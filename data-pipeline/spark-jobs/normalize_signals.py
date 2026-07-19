#!/usr/bin/env python3
"""
Blue Ocean Data Pipeline - Spark ETL Job
=========================================
Normalizes raw signals from GCS into a common schema, validates, deduplicates,
writes to BigQuery, and routes validation failures to a dead-letter path.

RAPIDS Accelerator: enabled via Dataproc runtime properties
  spark.plugins=com.nvidia.spark.SQLPlugin

Usage:
  spark-submit normalize_signals.py <source> <gcs_input_path> [--validate-only]
"""

from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from typing import Optional

from pyspark.sql import DataFrame, SparkSession, Row
from pyspark.sql.functions import (
    col,
    concat_ws,
    current_timestamp,
    expr,
    from_json,
    get_json_object,
    lit,
    row_number,
    sha2,
    to_json,
    to_timestamp,
    when,
)
from pyspark.sql.types import (
    ArrayType,
    DoubleType,
    IntegerType,
    LongType,
    StringType,
    StructField,
    StructType,
    TimestampType,
)
from pyspark.sql.window import Window

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
try:
    from lib.transform_core import (  # noqa: E402
        SOURCE_ENTITY_MAP,
        SOURCE_PARSE_FIELDS,
        SOURCE_SIGNAL_MAP,
        VALID_SOURCES,
    )
except ImportError:
    from transform_core import (  # noqa: E402
        SOURCE_ENTITY_MAP,
        SOURCE_PARSE_FIELDS,
        SOURCE_SIGNAL_MAP,
        VALID_SOURCES,
    )

COMMON_SCHEMA = StructType(
    [
        StructField("source", StringType(), False),
        StructField("entity_type", StringType(), False),
        StructField("entity_id", StringType(), False),
        StructField("signal_type", StringType(), False),
        StructField("payload", StringType(), False),
        StructField("observed_at", TimestampType(), False),
        StructField("ingested_at", TimestampType(), False),
    ]
)


def get_config() -> dict[str, str]:
    project = os.environ.get("BQ_PROJECT") or os.environ.get("GOOGLE_CLOUD_PROJECT", "")
    dataset = os.environ.get("BQ_DATASET", "blueocean_analytics")
    raw_bucket = os.environ.get("RAW_DATA_BUCKET", f"{project}-raw-data" if project else "")
    temp_bucket = os.environ.get("TEMP_BUCKET", f"{project}-spark-temp" if project else "")
    rejected_prefix = os.environ.get(
        "REJECTED_GCS_PREFIX",
        f"gs://{raw_bucket}/dead-letter" if raw_bucket else "",
    )
    return {
        "project": project,
        "dataset": dataset,
        "raw_bucket": raw_bucket,
        "temp_bucket": temp_bucket,
        "rejected_prefix": rejected_prefix.rstrip("/"),
    }


def get_spark_session(app_name: str = "BlueOcean_NormalizeSignals") -> SparkSession:
    config = get_config()
    builder = SparkSession.builder.appName(app_name)

    builder = builder.config("spark.plugins", "com.nvidia.spark.SQLPlugin")
    builder = builder.config("spark.rapids.sql.enabled", "true")
    builder = builder.config("spark.rapids.sql.explain", "NOT_ON_GPU")
    builder = builder.config("spark.sql.adaptive.enabled", "true")
    builder = builder.config("spark.sql.adaptive.coalescePartitions.enabled", "true")

    if config["temp_bucket"]:
        builder = builder.config(
            "temporaryGcsBucket",
            config["temp_bucket"].replace("gs://", ""),
        )
        builder = builder.config("viewsEnabled", "true")
        builder = builder.config("materializationDataset", config["dataset"])

    return builder.getOrCreate()


def parse_source_data(spark: SparkSession, source: str, gcs_input: str) -> DataFrame:
    entity_field, time_field = SOURCE_PARSE_FIELDS[source]
    raw_df = spark.read.json(gcs_input, multiLine=True)

    return raw_df.select(
        col(entity_field).alias("entity_id"),
        to_timestamp(col(time_field)).alias("observed_at"),
        col("payload"),
    )


def normalize_to_common_schema(parsed_df: DataFrame, source: str) -> DataFrame:
    entity_type = SOURCE_ENTITY_MAP[source]
    signal_type = SOURCE_SIGNAL_MAP[source]

    payload_col = when(col("payload").isNull(), lit("{}")).otherwise(
        when(col("payload").cast("string").rlike(r"^\s*\{.*\}\s*$"), col("payload").cast("string")).otherwise(
            to_json(col("payload"))
        )
    )

    return parsed_df.select(
        lit(source).alias("source"),
        lit(entity_type).alias("entity_type"),
        col("entity_id"),
        lit(signal_type).alias("signal_type"),
        payload_col.alias("payload"),
        col("observed_at"),
        current_timestamp().alias("ingested_at"),
    )


def validate_records(df: DataFrame) -> tuple[DataFrame, DataFrame]:
    valid_conditions = (
        col("entity_id").isNotNull()
        & (col("entity_id") != "")
        & col("observed_at").isNotNull()
        & col("source").isNotNull()
        & col("entity_type").isNotNull()
        & col("signal_type").isNotNull()
        & col("payload").isNotNull()
    )

    error_message = (
        when(col("entity_id").isNull() | (col("entity_id") == ""), lit("missing entity_id"))
        .when(col("observed_at").isNull(), lit("missing observed_at"))
        .when(col("source").isNull(), lit("missing source"))
        .when(col("entity_type").isNull(), lit("missing entity_type"))
        .when(col("signal_type").isNull(), lit("missing signal_type"))
        .when(col("payload").isNull(), lit("missing payload"))
        .otherwise(lit("unknown validation error"))
    )

    valid_df = df.filter(valid_conditions)
    invalid_df = df.filter(~valid_conditions).withColumn("error_message", error_message)
    return valid_df, invalid_df


def deduplicate(df: DataFrame) -> DataFrame:
    dedup_df = df.withColumn(
        "dedup_hash",
        sha2(
            concat_ws(
                "||",
                col("source"),
                col("entity_id"),
                col("signal_type"),
                col("observed_at").cast(StringType()),
            ),
            256,
        ),
    )
    window_spec = Window.partitionBy("dedup_hash").orderBy(col("ingested_at").desc())
    return (
        dedup_df.withColumn("rn", row_number().over(window_spec))
        .filter(col("rn") == 1)
        .drop("rn", "dedup_hash")
    )


def write_bigquery(df: DataFrame, table: str, project: str, dataset: str, mode: str = "append") -> None:
    (
        df.write.format("bigquery")
        .option("table", f"{project}.{dataset}.{table}")
        .option("writeMethod", "direct")
        .mode(mode)
        .save()
    )


def write_rejected_to_gcs(
    spark: SparkSession,
    invalid_df: DataFrame,
    source: str,
    rejected_prefix: str,
) -> None:
    if invalid_df.count() == 0:
        return

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    output_path = f"{rejected_prefix}/{source}/dt={today}/rejected_{ts}.json"

    invalid_df.select(
        "source",
        "entity_type",
        "entity_id",
        "signal_type",
        "payload",
        "observed_at",
        "ingested_at",
        "error_message",
    ).write.mode("overwrite").json(output_path)
    print(f"  Wrote rejected records to {output_path}")


def build_derived_competitors(deduped_df: DataFrame, project: str, dataset: str) -> None:
    competitors_df = (
        deduped_df.filter(col("entity_type") == "company")
        .groupBy("entity_id")
        .agg(
            expr("count(*)").alias("signal_count_30d"),
            expr("max(observed_at)").alias("last_signal_at"),
            expr("collect_set(signal_type)").alias("top_signal_types"),
        )
        .withColumnRenamed("entity_id", "competitor_id")
        .withColumn("name", col("competitor_id"))
        .withColumn("signal_count_7d", lit(None).cast(IntegerType()))
        .withColumn("updated_at", current_timestamp())
    )

    write_bigquery(competitors_df, "competitors", project, dataset)


def build_derived_market_signals(deduped_df: DataFrame, project: str, dataset: str) -> None:
    market_df = deduped_df.filter(col("entity_type").isin(["market", "technology"])).withColumn(
        "signal_id",
        sha2(
            concat_ws(
                "||",
                col("source"),
                col("entity_id"),
                col("signal_type"),
                col("observed_at").cast(StringType()),
            ),
            256,
        ),
    )

    market_df = market_df.withColumn(
        "sentiment",
        get_json_object(col("payload"), "$.sentiment").cast(DoubleType()),
    ).withColumn(
        "relevance_score",
        when(get_json_object(col("payload"), "$.relevance").isNotNull(), get_json_object(col("payload"), "$.relevance").cast(DoubleType())).otherwise(
            lit(0.5)
        ),
    )

    write_bigquery(
        market_df.select(
            "signal_id",
            "source",
            "entity_type",
            "entity_id",
            "signal_type",
            "payload",
            "observed_at",
            "ingested_at",
            "sentiment",
            "relevance_score",
        ),
        "market_signals",
        project,
        dataset,
    )


def build_derived_funding_events(deduped_df: DataFrame, project: str, dataset: str) -> None:
    funding_df = deduped_df.filter(
        (col("signal_type") == "news_mention")
        & (
            col("payload").contains("funding")
            | col("payload").contains("Series")
            | col("payload").contains("raised")
        )
    ).withColumn(
        "event_id",
        sha2(
            concat_ws("||", col("source"), col("entity_id"), col("observed_at").cast(StringType())),
            256,
        ),
    )

    write_bigquery(
        funding_df.select(
            "event_id",
            col("entity_id").alias("company_name"),
            lit("unknown").alias("round_type"),
            lit(None).cast(DoubleType()).alias("amount_usd"),
            lit(None).cast(ArrayType(StringType())).alias("investors"),
            col("observed_at").alias("announced_at"),
            "source",
            get_json_object(col("payload"), "$.source_url").alias("source_url"),
            "ingested_at",
        ),
        "funding_events",
        project,
        dataset,
    )


def build_derived_trend_signals(deduped_df: DataFrame, project: str, dataset: str) -> None:
    trend_df = deduped_df.filter(
        col("signal_type").isin(["search_volume", "social_discussion", "global_event"])
    ).withColumn(
        "trend_id",
        sha2(
            concat_ws("||", col("source"), col("entity_id"), col("observed_at").cast(StringType())),
            256,
        ),
    )

    write_bigquery(
        trend_df.select(
            "trend_id",
            col("entity_id").alias("keyword"),
            "source",
            get_json_object(col("payload"), "$.search_volume").cast(LongType()).alias("search_volume"),
            get_json_object(col("payload"), "$.trend_direction").alias("momentum"),
            lit(None).cast(ArrayType(StringType())).alias("related_queries"),
            "observed_at",
            "ingested_at",
        ),
        "trend_signals",
        project,
        dataset,
    )


def write_pipeline_run(
    spark: SparkSession,
    source: str,
    records_processed: int,
    records_rejected: int,
    status: str,
    project: str,
    dataset: str,
) -> None:
    run_record = Row(
        source=source,
        run_time=datetime.now(timezone.utc),
        records_processed=records_processed,
        records_rejected=records_rejected,
        status=status,
    )
    runs_df = spark.createDataFrame([run_record])
    write_bigquery(runs_df, "pipeline_runs", project, dataset)


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: normalize_signals.py <source> <gcs_input_path> [--validate-only]")
        sys.exit(1)

    source = sys.argv[1]
    gcs_input = sys.argv[2]
    validate_only = "--validate-only" in sys.argv

    if source not in VALID_SOURCES:
        print(f"Error: Unknown source '{source}'. Valid sources: {VALID_SOURCES}")
        sys.exit(1)

    config = get_config()
    if not config["project"]:
        print("Error: BQ_PROJECT or GOOGLE_CLOUD_PROJECT must be set")
        sys.exit(1)

    print(f"Starting pipeline for source={source}, input={gcs_input}")
    spark = get_spark_session()

    try:
        print("[1/6] Parsing raw data...")
        parsed_df = parse_source_data(spark, source, gcs_input)
        raw_count = parsed_df.count()
        print(f"  Parsed {raw_count} raw records")

        if raw_count == 0:
            write_pipeline_run(spark, source, 0, 0, "SUCCESS_EMPTY", config["project"], config["dataset"])
            print("  No records found.")
            return

        print("[2/6] Normalizing to common schema...")
        normalized_df = normalize_to_common_schema(parsed_df, source)

        print("[3/6] Validating records...")
        valid_df, invalid_df = validate_records(normalized_df)
        valid_count = valid_df.count()
        invalid_count = invalid_df.count()
        print(f"  Valid: {valid_count}, Invalid: {invalid_count}")

        if validate_only:
            if invalid_count > 0:
                invalid_df.select("entity_id", "error_message").show(5, truncate=False)
            return

        print("[4/6] Deduplicating...")
        deduped_df = deduplicate(valid_df)
        deduped_count = deduped_df.count()
        print(f"  After dedup: {deduped_count} (removed {valid_count - deduped_count} duplicates)")

        print("[5/6] Writing to BigQuery...")
        write_bigquery(deduped_df, "raw_signals", config["project"], config["dataset"])
        print(f"  Wrote {deduped_count} records to raw_signals")

        if invalid_count > 0:
            write_bigquery(invalid_df, "raw_signals_rejected", config["project"], config["dataset"])
            print(f"  Wrote {invalid_count} records to raw_signals_rejected")
            if config["rejected_prefix"]:
                write_rejected_to_gcs(spark, invalid_df, source, config["rejected_prefix"])

        print("[6/6] Building derived tables...")
        for name, builder in [
            ("competitors", build_derived_competitors),
            ("market_signals", build_derived_market_signals),
            ("funding_events", build_derived_funding_events),
            ("trend_signals", build_derived_trend_signals),
        ]:
            try:
                builder(deduped_df, config["project"], config["dataset"])
                print(f"  Built {name}")
            except Exception as exc:  # noqa: BLE001
                print(f"  Warning: {name} build failed: {exc}")

        write_pipeline_run(
            spark,
            source,
            deduped_count,
            invalid_count,
            "SUCCESS",
            config["project"],
            config["dataset"],
        )
        print(f"\nPipeline complete for {source}: {deduped_count} processed, {invalid_count} rejected")

    except Exception as exc:
        print(f"Pipeline failed: {exc}", file=sys.stderr)
        try:
            write_pipeline_run(
                spark,
                source,
                0,
                0,
                f"FAILED: {str(exc)[:200]}",
                config["project"],
                config["dataset"],
            )
        except Exception:
            pass
        raise
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
