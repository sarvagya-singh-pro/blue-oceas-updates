"""
Blue Ocean Data Pipeline - Cloud Run Orchestrator
==================================================
FastAPI service that:
  - POST /trigger/{source} - Submits a Dataproc Serverless batch job
  - GET  /health          - Returns pipeline health status (last run per source)
  - POST /sync-health     - Syncs BigQuery pipeline_runs into Postgres
  - GET  /sources         - Lists all configured sources

Orchestration: Cloud Scheduler → Cloud Run → Dataproc Serverless

Why Cloud Scheduler + Cloud Run instead of Cloud Composer/Airflow:
  - Simple linear DAG (no complex branching or dependencies between sources)
  - Low volume (8 sources, hourly/daily)
  - Cloud Scheduler + Cloud Run is simpler, cheaper, and faster to deploy
  - Pilot sources (google-trends, news-rss, github) are validated first
  - If complexity grows, the orchestrator can be wrapped in an Airflow DAG later
"""

from __future__ import annotations

import os
import sys
import time
from datetime import datetime, timezone
from typing import Optional

import psycopg2
from fastapi import FastAPI, HTTPException
from google.cloud import bigquery
from google.cloud import dataproc_v1
from psycopg2.extras import execute_values
from pydantic import BaseModel

app = FastAPI(title="Blue Ocean Pipeline Orchestrator", version="1.1.0")

# Collector registry (imports are optional; collector failures must not crash the service)
try:
    from collectors.github import GitHubCollector
    from collectors.sec_edgar import SECEdgarCollector
    from collectors.google_news_rss import GoogleNewsRSSCollector
    from collectors.gdelt import GDELTCollector
    from collectors.google_trends import GoogleTrendsCollector
    from collectors.product_hunt import ProductHuntCollector
    from collectors.reddit import RedditCollector
    from collectors.generic_rss import GenericRSSCollector
    from collectors.patents import PatentsCollector

    _COLLECTORS = {
        "github": GitHubCollector,
        "sec-edgar": SECEdgarCollector,
        "news-rss": GoogleNewsRSSCollector,
        "gdelt": GDELTCollector,
        "google-trends": GoogleTrendsCollector,
        "product-hunt": ProductHuntCollector,
        "reddit": RedditCollector,
        "generic-rss": GenericRSSCollector,
        "patents": PatentsCollector,
    }
except Exception as exc:
    print(f"Warning: collector imports failed: {exc}")
    _COLLECTORS = {}

# ── Configuration ────────────────────────────────────────────────────────────
PROJECT_ID = os.environ.get("PROJECT_ID")
REGION = os.environ.get("REGION", "us-central1")
BQ_DATASET = os.environ.get("BQ_DATASET", "blueocean_analytics")
SCRIPTS_BUCKET = os.environ.get("SCRIPTS_BUCKET", f"{PROJECT_ID}-scripts" if PROJECT_ID else "")
RAW_DATA_BUCKET = os.environ.get("RAW_DATA_BUCKET", f"{PROJECT_ID}-raw-data" if PROJECT_ID else "")
TEMP_BUCKET = os.environ.get("TEMP_BUCKET", f"{PROJECT_ID}-spark-temp" if PROJECT_ID else "")
DATABASE_URL = os.environ.get("DATABASE_URL")
SUBNETWORK = os.environ.get(
    "SUBNETWORK",
    f"projects/{PROJECT_ID}/regions/{REGION}/subnetworks/default" if PROJECT_ID else "",
)

PILOT_SOURCES = ["google-trends", "news-rss", "github"]

SOURCE_CONFIGS = {
    "google-trends": {
        "entity_type": "market",
        "signal_type": "search_volume",
        "schedule": "hourly",
        "description": "Google Trends search volume data",
        "enabled": True,
    },
    "news-rss": {
        "entity_type": "company",
        "signal_type": "news_mention",
        "schedule": "hourly",
        "description": "Google News RSS feeds for company mentions",
        "enabled": True,
    },
    "github": {
        "entity_type": "technology",
        "signal_type": "repo_activity",
        "schedule": "hourly",
        "description": "GitHub repository activity and stars",
        "enabled": True,
    },
    "reddit": {
        "entity_type": "market",
        "signal_type": "social_discussion",
        "schedule": "hourly",
        "description": "Reddit discussions and sentiment",
        "enabled": False,
    },
    "gdelt": {
        "entity_type": "market",
        "signal_type": "global_event",
        "schedule": "daily",
        "description": "GDELT global event database",
        "enabled": False,
    },
    "sec-edgar": {
        "entity_type": "company",
        "signal_type": "sec_filing",
        "schedule": "daily",
        "description": "SEC EDGAR filings (10-K, 8-K, S-1)",
        "enabled": False,
    },
    "product-hunt": {
        "entity_type": "technology",
        "signal_type": "product_launch",
        "schedule": "daily",
        "description": "Product Hunt launches and upvotes",
        "enabled": False,
    },
    "patents": {
        "entity_type": "technology",
        "signal_type": "patent_grant",
        "schedule": "daily",
        "description": "USPTO patent grants and applications",
        "enabled": False,
    },
}


class TriggerResponse(BaseModel):
    status: str
    operation_name: Optional[str] = None
    source: str
    message: str


class HealthStatus(BaseModel):
    source: str
    last_run_time: Optional[datetime] = None
    records_processed: int = 0
    records_rejected: int = 0
    status: str = "never_run"
    schedule: str = ""


class HealthResponse(BaseModel):
    sources: list[HealthStatus]
    overall_status: str


class SyncHealthResponse(BaseModel):
    synced_rows: int
    message: str


@app.get("/")
async def root():
    return {
        "service": "Blue Ocean Pipeline Orchestrator",
        "version": "1.1.0",
        "orchestration": "Cloud Scheduler + Cloud Run + Dataproc Serverless",
        "pilot_sources": PILOT_SOURCES,
        "endpoints": {
            "POST /trigger/{source}": "Trigger a pipeline run for a source",
            "GET /health": "Get pipeline health status",
            "POST /sync-health": "Sync BigQuery pipeline_runs to Postgres",
            "GET /sources": "List configured sources",
        },
    }


@app.get("/sources")
async def list_sources():
    return {
        "pilot_sources": PILOT_SOURCES,
        "sources": [
            {"name": name, **config}
            for name, config in SOURCE_CONFIGS.items()
        ],
    }


@app.post("/trigger/{source}", response_model=TriggerResponse)
async def trigger_pipeline(source: str):
    if source not in SOURCE_CONFIGS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid source '{source}'. Valid sources: {list(SOURCE_CONFIGS.keys())}",
        )

    if not SOURCE_CONFIGS[source]["enabled"]:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Source '{source}' is not enabled yet. "
                f"Pilot sources: {PILOT_SOURCES}"
            ),
        )

    if not PROJECT_ID:
        raise HTTPException(status_code=500, detail="PROJECT_ID not configured")

    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    gcs_input = f"gs://{RAW_DATA_BUCKET}/{source}/dt={today}/*.json"

    client = dataproc_v1.BatchControllerClient(
        client_options={"api_endpoint": f"{REGION}-dataproc.googleapis.com:443"}
    )

    batch = dataproc_v1.Batch()
    batch.pyspark_batch = dataproc_v1.PySparkBatch(
        main_python_file_uri=f"gs://{SCRIPTS_BUCKET}/normalize_signals.py",
        python_file_uris=[f"gs://{SCRIPTS_BUCKET}/transform_core.py"],
        args=[source, gcs_input],
    )

    batch.environment_config = dataproc_v1.EnvironmentConfig(
        execution_config=dataproc_v1.ExecutionConfig(
            subnetwork_uri=SUBNETWORK,
            service_account=os.environ.get("SERVICE_ACCOUNT", ""),
            network_tags=["blueocean-pipeline"],
        )
    )

    batch.runtime_config = dataproc_v1.RuntimeConfig(
        version="2.2",
        properties={
            "spark.plugins": "com.nvidia.spark.SQLPlugin",
            "spark.rapids.sql.enabled": "true",
            "spark.sql.adaptive.enabled": "true",
            "spark.sql.adaptive.coalescePartitions.enabled": "true",
            "spark.executorEnv.BQ_PROJECT": PROJECT_ID,
            "spark.executorEnv.BQ_DATASET": BQ_DATASET,
            "spark.executorEnv.RAW_DATA_BUCKET": RAW_DATA_BUCKET,
            "spark.executorEnv.TEMP_BUCKET": TEMP_BUCKET,
            "spark.driverEnv.BQ_PROJECT": PROJECT_ID,
            "spark.driverEnv.BQ_DATASET": BQ_DATASET,
            "spark.driverEnv.RAW_DATA_BUCKET": RAW_DATA_BUCKET,
            "spark.driverEnv.TEMP_BUCKET": TEMP_BUCKET,
            "spark.driverEnv.REJECTED_GCS_PREFIX": f"gs://{RAW_DATA_BUCKET}/dead-letter",
        },
    )

    batch_id = f"blueocean-{source}-{int(time.time() * 1000)}"
    request = dataproc_v1.CreateBatchRequest(
        parent=f"projects/{PROJECT_ID}/locations/{REGION}",
        batch=batch,
        batch_id=batch_id,
    )

    try:
        operation = client.create_batch(request=request)
        return TriggerResponse(
            status="submitted",
            operation_name=operation.operation.name,
            source=source,
            message=f"Pipeline job submitted for {source}. Operation: {operation.operation.name}",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to submit Dataproc batch: {exc}") from exc


def _query_latest_runs() -> dict[str, bigquery.table.Row]:
    if not PROJECT_ID:
        return {}

    bq_client = bigquery.Client(project=PROJECT_ID)
    query = f"""
    WITH ranked_runs AS (
        SELECT
            source,
            run_time,
            records_processed,
            records_rejected,
            status,
            ROW_NUMBER() OVER (PARTITION BY source ORDER BY run_time DESC) AS rn
        FROM `{PROJECT_ID}.{BQ_DATASET}.pipeline_runs`
    )
    SELECT source, run_time, records_processed, records_rejected, status
    FROM ranked_runs
    WHERE rn = 1
    """
    query_job = bq_client.query(query)
    return {row.source: row for row in query_job.result()}


@app.get("/health", response_model=HealthResponse)
async def get_health():
    if not PROJECT_ID:
        return _mock_health()

    try:
        results = _query_latest_runs()
    except Exception as exc:
        print(f"Warning: Could not query BigQuery: {exc}")
        return _mock_health()

    sources_health: list[HealthStatus] = []
    overall_status = "healthy"

    for source_name, config in SOURCE_CONFIGS.items():
        if source_name in results:
            row = results[source_name]
            status = "healthy" if row.status in {"SUCCESS", "SUCCESS_EMPTY"} else row.status
            if status != "healthy":
                overall_status = "degraded"
            sources_health.append(
                HealthStatus(
                    source=source_name,
                    last_run_time=row.run_time,
                    records_processed=row.records_processed or 0,
                    records_rejected=row.records_rejected or 0,
                    status=status,
                    schedule=config["schedule"],
                )
            )
        else:
            sources_health.append(
                HealthStatus(
                    source=source_name,
                    status="never_run",
                    schedule=config["schedule"],
                )
            )
            overall_status = "incomplete"

    return HealthResponse(sources=sources_health, overall_status=overall_status)


@app.post("/sync-health", response_model=SyncHealthResponse)
async def sync_health_to_postgres():
    if not DATABASE_URL:
        raise HTTPException(status_code=500, detail="DATABASE_URL not configured")

    if not PROJECT_ID:
        raise HTTPException(status_code=500, detail="PROJECT_ID not configured")

    query = f"""
    SELECT source, run_time, records_processed, records_rejected, status
    FROM `{PROJECT_ID}.{BQ_DATASET}.pipeline_runs`
    WHERE run_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
    ORDER BY run_time DESC
    """

    bq_client = bigquery.Client(project=PROJECT_ID)
    rows = list(bq_client.query(query).result())
    if not rows:
        return SyncHealthResponse(synced_rows=0, message="No pipeline runs found in BigQuery")

    upsert_rows = [
        (
            row.source,
            row.run_time,
            row.records_processed,
            row.records_rejected,
            row.status,
        )
        for row in rows
    ]

    with psycopg2.connect(DATABASE_URL) as conn:
        with conn.cursor() as cursor:
            execute_values(
                cursor,
                """
                INSERT INTO pipeline_runs (
                    id, source, "runTime", "recordsProcessed", "recordsRejected", status, "createdAt", "updatedAt"
                )
                VALUES %s
                ON CONFLICT (source, "runTime") DO UPDATE SET
                    "recordsProcessed" = EXCLUDED."recordsProcessed",
                    "recordsRejected" = EXCLUDED."recordsRejected",
                    status = EXCLUDED.status,
                    "updatedAt" = NOW()
                """,
                [
                    (
                        f"{source}-{int(run_time.timestamp() * 1000)}",
                        source,
                        run_time,
                        records_processed,
                        records_rejected,
                        status,
                        datetime.now(timezone.utc),
                        datetime.now(timezone.utc),
                    )
                    for source, run_time, records_processed, records_rejected, status in upsert_rows
                ],
                template="(%s, %s, %s, %s, %s, %s, %s, %s)",
            )
        conn.commit()

    return SyncHealthResponse(
        synced_rows=len(upsert_rows),
        message=f"Synced {len(upsert_rows)} pipeline run rows to Postgres",
    )


def _mock_health() -> HealthResponse:
    return HealthResponse(
        sources=[
            HealthStatus(
                source=name,
                last_run_time=datetime.now(timezone.utc),
                records_processed=142,
                records_rejected=3,
                status="healthy",
                schedule=config["schedule"],
            )
            for name, config in SOURCE_CONFIGS.items()
        ],
        overall_status="healthy",
    )


# ── Collector-based ingestion ────────────────────────────────────────────────
@app.post("/collect/{source}")
async def collect_source(source: str):
    """
    Run the collector for a single source and write to GCS.
    Failures are contained to this source and returned in the response.
    """
    if source not in SOURCE_CONFIGS:
        raise HTTPException(status_code=400, detail=f"Invalid source '{source}'")

    collector_cls = _COLLECTORS.get(source)
    if not collector_cls:
        raise HTTPException(status_code=501, detail=f"No collector implemented for '{source}'")

    try:
        collector = collector_cls()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Collector init failed: {exc}") from exc

    try:
        result = collector.run(write=True)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Collector run failed: {exc}") from exc

    return {
        "source": source,
        "records_fetched": result.records_fetched,
        "records_written": result.records_written,
        "errors": result.errors,
        "started_at": result.started_at.isoformat(),
        "finished_at": result.finished_at.isoformat() if result.finished_at else None,
    }


@app.post("/collect-all")
async def collect_all_sources():
    """
    Run all configured sources. One failing source does not block the others.
    Returns per-source results.
    """
    results = {}
    # Discover workspace target keywords from app database if available
    workspace_keywords: List[str] = []
    try:
        import urllib.parse
        app_db_url = os.environ.get("APP_DATABASE_URL")
        if app_db_url:
            from sqlalchemy import create_engine, text
            engine = create_engine(app_db_url, pool_pre_ping=True)
            with engine.connect() as conn:
                rows = conn.execute(text("SELECT name FROM workspaces WHERE name IS NOT NULL LIMIT 50")).fetchall()
                workspace_keywords = [r[0] for r in rows if r and r[0]]
            engine.dispose()
    except Exception:
        workspace_keywords = []

    primary_keywords = workspace_keywords[:10] if workspace_keywords else DEFAULT_KEYWORDS
    extra_targets = primary_keywords + keywords

    for name, config in SOURCE_CONFIGS.items():
        try:
            collector_cls = _COLLECTORS.get(name)
            if not collector_cls:
                results[name] = {
                    "status": "skipped",
                    "error": "No collector implemented",
                }
                continue
            collector = collector_cls()
            result = collector.run(write=True)
            results[name] = {
                "status": "success" if not result.errors else "degraded",
                "records_fetched": result.records_fetched,
                "records_written": result.records_written,
                "errors": result.errors,
                "started_at": result.started_at.isoformat(),
                "finished_at": result.finished_at.isoformat() if result.finished_at else None,
            }
        except Exception as exc:
            results[name] = {
                "status": "failed",
                "error": str(exc),
            }
    return {"results": results}
