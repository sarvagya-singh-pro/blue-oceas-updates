#!/usr/bin/env python3
"""
Local end-to-end validation for pilot sources (google-trends, news-rss, github).

Runs parse → normalize → validate → dedup without Spark/GCP to confirm schema
and dedup logic before scaling to all nine sources.
"""

from __future__ import annotations

import json
import os
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE_DIR))

from lib.transform_core import PILOT_SOURCES, dedup_hash, process_records  # noqa: E402

SAMPLE_DIR = BASE_DIR / "sample-data" / "output"
VALIDATED_DIR = BASE_DIR / "sample-data" / "validated"


def load_partitioned_source(source: str) -> list[dict]:
    source_dir = SAMPLE_DIR / source
    if not source_dir.exists():
        return []

    records: list[dict] = []
    for partition_dir in sorted(source_dir.glob("dt=*")):
        for json_file in partition_dir.glob("*.json"):
            with json_file.open() as handle:
                payload = json.load(handle)
            if isinstance(payload, list):
                records.extend(payload)
            else:
                records.append(payload)
    return records


def write_jsonl(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w") as handle:
        for row in rows:
            handle.write(json.dumps(row) + "\n")


def validate_source(source: str) -> dict:
    raw_records = load_partitioned_source(source)
    ingested_at = datetime.now(timezone.utc)
    deduped, rejected, stats = process_records(source, raw_records, ingested_at=ingested_at)

    deduped_rows = [row.as_dict() for row in deduped]
    rejected_rows = [row.as_dict() for row in rejected]

    write_jsonl(VALIDATED_DIR / source / "raw_signals.jsonl", deduped_rows)
    write_jsonl(VALIDATED_DIR / source / "raw_signals_rejected.jsonl", rejected_rows)

    hash_counts: dict[str, int] = defaultdict(int)
    for row in deduped:
        hash_counts[dedup_hash(row)] += 1
    duplicate_hashes = [key for key, count in hash_counts.items() if count > 1]

    return {
        "source": source,
        "raw_count": len(raw_records),
        "valid_after_dedup": len(deduped),
        "rejected_count": len(rejected),
        "duplicates_removed": stats["duplicates_removed"],
        "duplicate_hash_violations": len(duplicate_hashes),
    }


def main() -> int:
    print("Blue Ocean pipeline local validation")
    print(f"Sample input:  {SAMPLE_DIR}")
    print(f"Validated out: {VALIDATED_DIR}\n")

    if not SAMPLE_DIR.exists():
        print("Sample data not found. Run:")
        print("  python data-pipeline/sample-data/generate_sample_data.py")
        return 1

    results = []
    failed = False

    for source in PILOT_SOURCES:
        print(f"Validating {source}...")
        result = validate_source(source)
        results.append(result)

        print(
            f"  raw={result['raw_count']} "
            f"deduped={result['valid_after_dedup']} "
            f"rejected={result['rejected_count']} "
            f"duplicates_removed={result['duplicates_removed']}"
        )

        if result["duplicate_hash_violations"] > 0:
            print(f"  FAIL: found {result['duplicate_hash_violations']} duplicate dedup keys")
            failed = True

        if result["raw_count"] == 0:
            print("  WARN: no sample records found")
            failed = True

    print("\nSummary")
    print("-" * 72)
    for result in results:
        print(
            f"{result['source']:14} "
            f"raw={result['raw_count']:4} "
            f"out={result['valid_after_dedup']:4} "
            f"rejected={result['rejected_count']:3}"
        )

    if failed:
        print("\nValidation failed.")
        return 1

    print("\nValidation passed for pilot sources.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
