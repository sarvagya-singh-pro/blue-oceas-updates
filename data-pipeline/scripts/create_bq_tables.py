#!/usr/bin/env python3
"""Create BigQuery dataset and tables from JSON schema definitions."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

from google.cloud import bigquery

SCHEMA_DIR = Path(__file__).resolve().parents[1] / "bq-schema"

TABLE_DEFINITIONS = {
    "raw_signals": {
        "partition_field": "observed_at",
        "clustering_fields": ["entity_type"],
    },
    "raw_signals_rejected": {
        "partition_field": "ingested_at",
        "clustering_fields": ["source"],
    },
    "competitors": {},
    "market_signals": {},
    "funding_events": {},
    "trend_signals": {},
    "pipeline_runs": {
        "partition_field": "run_time",
        "clustering_fields": ["source"],
    },
}


def load_schema(table_name: str) -> list[bigquery.SchemaField]:
    schema_path = SCHEMA_DIR / f"{table_name}.json"
    with schema_path.open() as handle:
        raw = json.load(handle)

    return [
        bigquery.SchemaField(
            name=field["name"],
            field_type=field["type"],
            mode=field.get("mode", "NULLABLE"),
        )
        for field in raw
    ]


def create_tables(project_id: str, dataset_id: str) -> None:
    client = bigquery.Client(project=project_id)
    dataset_ref = bigquery.Dataset(f"{project_id}.{dataset_id}")
    dataset_ref.location = os.environ.get("BQ_LOCATION", "US")
    client.create_dataset(dataset_ref, exists_ok=True)

    for table_name, options in TABLE_DEFINITIONS.items():
        table = bigquery.Table(f"{project_id}.{dataset_id}.{table_name}", schema=load_schema(table_name))

        partition_field = options.get("partition_field")
        if partition_field:
            table.time_partitioning = bigquery.TimePartitioning(field=partition_field)

        clustering_fields = options.get("clustering_fields")
        if clustering_fields:
            table.clustering_fields = clustering_fields

        client.create_table(table, exists_ok=True)
        print(f"Ensured table {project_id}.{dataset_id}.{table_name}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Create Blue Ocean BigQuery tables")
    parser.add_argument("--project", default=os.environ.get("PROJECT_ID") or os.environ.get("GOOGLE_CLOUD_PROJECT"))
    parser.add_argument("--dataset", default=os.environ.get("BQ_DATASET", "blueocean_analytics"))
    args = parser.parse_args()

    if not args.project:
        raise SystemExit("PROJECT_ID or GOOGLE_CLOUD_PROJECT is required")

    create_tables(args.project, args.dataset)


if __name__ == "__main__":
    main()
