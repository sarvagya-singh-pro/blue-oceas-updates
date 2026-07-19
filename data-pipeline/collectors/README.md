# Blue Ocean Data Pipeline - Collectors

## Overview

Collectors fetch raw data from external sources and write normalized JSON to the GCS landing zone:

```
gs://{PROJECT_ID}-raw-data/{source}/dt=YYYY-MM-DD/*.json
```

Each collector:
- reads secrets from environment variables
- respects rate limits with backoff
- normalizes to the Phase 5 common schema
- writes deduplicated output to GCS
- returns a `CollectionResult` even when the source is unreachable

## Sources

| Source | Collector | Schedule | Auth |
|--------|-----------|----------|------|
| GitHub API | `GitHubCollector` | hourly | `GITHUB_TOKEN` |
| SEC EDGAR | `SECEdgarCollector` | daily | `SEC_EDGAR_USER_AGENT` |
| Google News RSS | `GoogleNewsRSSCollector` | hourly | none |
| GDELT | `GDELTCollector` | daily | none |
| Google Trends | `GoogleTrendsCollector` | hourly | `APILAYER_API_KEY` |
| Product Hunt | `ProductHuntCollector` | daily | `PRODUCT_HUNT_TOKEN` |
| Reddit API | `RedditCollector` | hourly | `REDDIT_API_TOKEN` (optional) |
| Generic RSS | `GenericRSSCollector` | hourly | none |
| Patents | `PatentsCollector` | daily | none |

## Local validation

```bash
PYTHONPATH=data-pipeline python3 data-pipeline/validate_collectors.py
PYTHONPATH=data-pipeline python3 data-pipeline/validate_all_collectors.py
```

## Deployment

Collectors run inside the Cloud Run orchestrator. To add a new source:

1. Implement `source_name`, `entity_type`, `signal_type`, and `fetch()`/`normalize()` in `data-pipeline/collectors/`.
2. Register it in `data-pipeline/cloud-run-orchestrator/main.py` under `_COLLECTORS`.
3. Add the source to `SOURCE_CONFIGS` in the same file.
4. Set the required environment variables/secrets in Cloud Run.
5. Update `.env.example` if a new secret is introduced.

### Cloud Run secrets

The orchestrator needs:
- `PROJECT_ID`
- `RAW_DATA_BUCKET`
- `DATABASE_URL` (optional, for `/sync-health`)
- Source-specific keys: `GITHUB_TOKEN`, `APILAYER_API_KEY`, `PRODUCT_HUNT_TOKEN`, `SEC_EDGAR_USER_AGENT`, `REDDIT_API_TOKEN`

Set secrets with:
```bash
gcloud run services update-secrets blueocean-pipeline-orchestrator \
  --region us-central1 \
  --add-secret=GITHUB_TOKEN=github-token:latest \
  ...
```

### Endpoints

- `POST /collect/{source}` - run one source
- `POST /collect-all` - run all sources (one failing source does not block the others)
- `POST /trigger/{source}` - submit Dataproc batch for an already-landed source
- `GET /health` - pipeline health status
- `POST /sync-health` - sync BigQuery pipeline runs to Postgres