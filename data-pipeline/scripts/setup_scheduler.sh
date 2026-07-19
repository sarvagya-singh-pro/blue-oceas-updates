#!/usr/bin/env bash
# Create Cloud Scheduler jobs for pilot sources (google-trends, news-rss, github).
# Daily sources are scaffolded but commented until pilot validation completes.
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?PROJECT_ID is required}"
REGION="${REGION:-us-central1}"
CLOUD_RUN_URL="${CLOUD_RUN_URL:?CLOUD_RUN_URL is required (Cloud Run orchestrator base URL)}"
SERVICE_ACCOUNT="${SERVICE_ACCOUNT:?SERVICE_ACCOUNT is required (OIDC service account email)}"

create_job() {
  local source="$1"
  local schedule="$2"
  local job_name="blueocean-trigger-${source}"

  if gcloud scheduler jobs describe "${job_name}" --location="${REGION}" >/dev/null 2>&1; then
    echo "Updating scheduler job ${job_name}"
    gcloud scheduler jobs update http "${job_name}" \
      --location="${REGION}" \
      --schedule="${schedule}" \
      --uri="${CLOUD_RUN_URL}/trigger/${source}" \
      --http-method=POST \
      --oidc-service-account-email="${SERVICE_ACCOUNT}" \
      --oidc-token-audience="${CLOUD_RUN_URL}"
  else
    echo "Creating scheduler job ${job_name}"
    gcloud scheduler jobs create http "${job_name}" \
      --location="${REGION}" \
      --schedule="${schedule}" \
      --uri="${CLOUD_RUN_URL}/trigger/${source}" \
      --http-method=POST \
      --oidc-service-account-email="${SERVICE_ACCOUNT}" \
      --oidc-token-audience="${CLOUD_RUN_URL}"
  fi
}

echo "Creating hourly scheduler jobs for pilot sources..."
create_job "google-trends" "0 * * * *"
create_job "news-rss" "15 * * * *"
create_job "github" "30 * * * *"

cat <<'EOF'

Pilot scheduler jobs created.

After pilot validation, enable remaining sources:
  reddit           -> 45 * * * *
  gdelt            -> 0 6 * * *
  sec-edgar        -> 15 6 * * *
  product-hunt     -> 30 6 * * *
  patents          -> 45 6 * * *

Also create a health sync job (optional):
  gcloud scheduler jobs create http blueocean-sync-health \
    --schedule="5 * * * *" \
    --uri="${CLOUD_RUN_URL}/sync-health" \
    --http-method=POST \
    --oidc-service-account-email="${SERVICE_ACCOUNT}" \
    --oidc-token-audience="${CLOUD_RUN_URL}"

EOF
