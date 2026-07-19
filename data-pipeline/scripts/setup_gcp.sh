#!/usr/bin/env bash
# Provision GCS landing zone, BigQuery tables, and upload Spark job artifacts.
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?PROJECT_ID is required}"
REGION="${REGION:-us-central1}"
BQ_DATASET="${BQ_DATASET:-blueocean_analytics}"
RAW_BUCKET="${RAW_BUCKET:-${PROJECT_ID}-raw-data}"
SCRIPTS_BUCKET="${SCRIPTS_BUCKET:-${PROJECT_ID}-scripts}"
TEMP_BUCKET="${TEMP_BUCKET:-${PROJECT_ID}-spark-temp}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Provisioning Blue Ocean data pipeline for project=${PROJECT_ID}"

for bucket in "${RAW_BUCKET}" "${SCRIPTS_BUCKET}" "${TEMP_BUCKET}"; do
  if gsutil ls -b "gs://${bucket}" >/dev/null 2>&1; then
    echo "Bucket exists: gs://${bucket}"
  else
    echo "Creating bucket: gs://${bucket}"
    gsutil mb -p "${PROJECT_ID}" -l "${REGION}" "gs://${bucket}"
  fi
done

echo "Creating GCS source prefixes..."
for source in google-trends news-rss github reddit gdelt sec-edgar product-hunt patents; do
  echo "placeholder" | gsutil cp - "gs://${RAW_BUCKET}/${source}/.keep" >/dev/null
  echo "placeholder" | gsutil cp - "gs://${RAW_BUCKET}/dead-letter/${source}/.keep" >/dev/null
done

echo "Creating BigQuery tables..."
PROJECT_ID="${PROJECT_ID}" BQ_DATASET="${BQ_DATASET}" python3 "${ROOT_DIR}/scripts/create_bq_tables.py"

echo "Uploading Spark job and shared library..."
gsutil cp "${ROOT_DIR}/spark-jobs/normalize_signals.py" "gs://${SCRIPTS_BUCKET}/normalize_signals.py"
gsutil cp "${ROOT_DIR}/lib/transform_core.py" "gs://${SCRIPTS_BUCKET}/transform_core.py"

cat <<EOF

Infrastructure ready.

Next steps:
1. Upload sample data:
     python3 data-pipeline/sample-data/generate_sample_data.py
     gsutil -m cp -r data-pipeline/sample-data/output/* gs://${RAW_BUCKET}/

2. Deploy orchestrator (Cloud Run) from data-pipeline/cloud-run-orchestrator/

3. Create scheduler jobs for pilot sources:
     PROJECT_ID=${PROJECT_ID} REGION=${REGION} CLOUD_RUN_URL=<url> \\
       bash data-pipeline/scripts/setup_scheduler.sh

EOF
