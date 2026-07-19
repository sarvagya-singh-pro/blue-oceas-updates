# Blue Ocean Data Pipeline

Production data ingestion: **GCS (raw landing) → Dataproc Serverless Spark + RAPIDS → BigQuery (analytics)**, orchestrated by **Cloud Scheduler + Cloud Run**.

## Architecture

```
Data Sources (9)
  google-trends | news-rss | github | reddit | gdelt | sec-edgar | product-hunt | patents
        │
        ▼  raw JSON, partitioned by ingestion date
GCS Raw Landing Zone
  gs://{PROJECT_ID}-raw-data/{source}/dt=YYYY-MM-DD/*.json
        │
        ▼  Cloud Scheduler → Cloud Run orchestrator → Dataproc Serverless
Spark ETL (normalize_signals.py + RAPIDS)
  parse → normalize → validate → hash dedup → BigQuery
        │
        ├── raw_signals (append-only, partitioned by observed_at, clustered by entity_type)
        ├── raw_signals_rejected + gs://.../dead-letter/{source}/dt=.../ (validation failures)
        ├── competitors | market_signals | funding_events | trend_signals
        └── pipeline_runs (health metrics)
        │
        ▼  POST /sync-health (optional)
Postgres pipeline_runs  →  /api/pipeline/health  →  Data Sources Monitor UI
```

## Orchestration choice: Cloud Scheduler + Cloud Run

**Not Cloud Composer/Airflow** because:

- Each source is an independent linear job (no cross-source DAG dependencies)
- Low volume (hourly/daily for 8–9 sources)
- Faster to deploy and cheaper to operate
- Pilot sources are validated first; remaining sources are gated behind `enabled: false`

Composer remains a future option if cross-source dependencies or branching orchestration is needed.

## Common schema

All sources normalize to:

| Field | Type | Notes |
|-------|------|-------|
| `source` | STRING | e.g. `google-trends` |
| `entity_type` | STRING | `company` \| `investor` \| `technology` \| `market` |
| `entity_id` | STRING | Source-specific identifier |
| `signal_type` | STRING | e.g. `search_volume`, `news_mention` |
| `payload` | STRING (JSON) | Source-specific metadata |
| `observed_at` | TIMESTAMP | When the signal occurred |
| `ingested_at` | TIMESTAMP | Pipeline ingestion time |

**Dedup key:** `sha256(source || entity_id || signal_type || observed_at)` — keeps the latest `ingested_at` row.

## Pilot phase (validate first)

Pilot sources (enabled end-to-end):

1. `google-trends` — hourly
2. `news-rss` — hourly
3. `github` — hourly

Remaining six sources have parsers and schemas ready but are disabled in the orchestrator until pilot validation passes.

## Local validation (no GCP required)

```bash
# 1. Generate sample partitioned raw data (+ intentional invalid/duplicate rows)
python3 data-pipeline/sample-data/generate_sample_data.py

# 2. Run unit tests for shared transform logic
PYTHONPATH=data-pipeline python3 -m pytest data-pipeline/tests -q

# 3. End-to-end local validation for pilot sources
python3 data-pipeline/scripts/validate_local.py
```

Validated output is written to `data-pipeline/sample-data/validated/{source}/`.

## GCP provisioning

```bash
export PROJECT_ID=your-gcp-project
export REGION=us-central1

# Creates buckets, GCS prefixes, BigQuery tables, uploads Spark artifacts
bash data-pipeline/scripts/setup_gcp.sh

# Upload sample data to GCS landing zone
gsutil -m cp -r data-pipeline/sample-data/output/* gs://${PROJECT_ID}-raw-data/
```

### BigQuery dataset: `blueocean_analytics`

| Table | Partition | Cluster | Purpose |
|-------|-----------|---------|---------|
| `raw_signals` | `observed_at` | `entity_type` | Append-only normalized signals |
| `raw_signals_rejected` | `ingested_at` | `source` | Dead-letter with `error_message` |
| `competitors` | — | — | Company entity rollups |
| `market_signals` | — | — | Market/technology signals |
| `funding_events` | — | — | Funding-related news |
| `trend_signals` | — | — | Search/social trend signals |
| `pipeline_runs` | `run_time` | `source` | Pipeline health metrics |

Recreate tables manually:

```bash
PROJECT_ID=$PROJECT_ID python3 data-pipeline/scripts/create_bq_tables.py
```

## Deploy orchestrator (Cloud Run)

```bash
cd data-pipeline/cloud-run-orchestrator
gcloud run deploy blueocean-pipeline-orchestrator \
  --source . \
  --region $REGION \
  --set-env-vars PROJECT_ID=$PROJECT_ID,BQ_DATASET=blueocean_analytics,DATABASE_URL=$DATABASE_URL
```

Endpoints:

- `POST /trigger/{source}` — submit Dataproc Serverless batch
- `GET /health` — latest run per source from BigQuery
- `POST /sync-health` — sync BigQuery `pipeline_runs` → Postgres
- `GET /sources` — configured sources and pilot status

## Cloud Scheduler (pilot sources)

```bash
export CLOUD_RUN_URL=https://blueocean-pipeline-orchestrator-....run.app
export SERVICE_ACCOUNT=pipeline-runner@${PROJECT_ID}.iam.gserviceaccount.com

bash data-pipeline/scripts/setup_scheduler.sh
```

| Source | Schedule |
|--------|----------|
| google-trends | `0 * * * *` |
| news-rss | `15 * * * *` |
| github | `30 * * * *` |
| reddit | `45 * * * *` (after pilot) |
| gdelt, sec-edgar, product-hunt, patents | daily at 06:00+ (after pilot) |

## Dead-letter path

Records failing schema validation are:

1. Appended to BigQuery `raw_signals_rejected` with `error_message`
2. Written to GCS: `gs://{PROJECT_ID}-raw-data/dead-letter/{source}/dt=YYYY-MM-DD/rejected_*.json`

Nothing is silently dropped.

## Pipeline health → UI

Spark writes run metrics to BigQuery `pipeline_runs`. The orchestrator can sync to Postgres:

```bash
curl -X POST https://$CLOUD_RUN_URL/sync-health
```

The Next.js app reads `/api/pipeline/health` (Postgres first, orchestrator fallback) to populate the **Data Sources Monitor** dashboard.

## Manual trigger

```bash
curl -X POST https://$CLOUD_RUN_URL/trigger/google-trends
```

Or locally:

```bash
cd data-pipeline/cloud-run-orchestrator
PROJECT_ID=$PROJECT_ID uvicorn main:app --reload
curl -X POST http://localhost:8080/trigger/google-trends
```

## File layout

```
data-pipeline/
├── bq-schema/                  # BigQuery table schemas (JSON)
├── cloud-run-orchestrator/     # FastAPI orchestrator
├── lib/transform_core.py       # Shared parse/validate/dedup logic
├── sample-data/                # Local sample raw + validated output
├── scripts/
│   ├── create_bq_tables.py
│   ├── setup_gcp.sh
│   ├── setup_scheduler.sh
│   └── validate_local.py
├── spark-jobs/normalize_signals.py
└── tests/test_transform_core.py
```
