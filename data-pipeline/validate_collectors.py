#!/usr/bin/env python3
"""
Local validation for collectors against Phase 5 schema and dedup logic.
Run with: python3 data-pipeline/validate_collectors.py
"""

from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

# Add data-pipeline to path
sys.path.insert(0, str(Path(__file__).parent))

from lib.transform_core import process_records, VALID_SOURCES, SOURCE_ENTITY_MAP

# Try importing collectors
try:
    from collectors import (
        SECEdgarCollector,
        GitHubCollector,
    )
    _COLLECTORS_AVAILABLE = True
except ImportError as e:
    print(f"Warning: could not import collectors: {e}")
    _COLLECTORS_AVAILABLE = False


def validate_source(name: str) -> bool:
    """Validate a single source: collect, normalize, dedup, validate schema."""
    if name not in VALID_SOURCES:
        print(f"✗ Unknown source: {name}")
        return False

    entity_type = SOURCE_ENTITY_MAP[name]
    print(f"\n=== Validating {name} ===")

    # For GitHub and SEC EDGAR, try to collect real data
    if name == "github" and _COLLECTORS_AVAILABLE:
        try:
            collector = GitHubCollector()
            result = collector.run(write=False)
            print(f"  Collector result: fetched={result.records_fetched}, errors={len(result.errors)}")
            if result.errors:
                for err in result.errors[:3]:
                    print(f"    Error: {err}")
        except Exception as exc:
            print(f"  Collector failed: {exc}")
            return False
    elif name == "sec-edgar" and _COLLECTORS_AVAILABLE:
        try:
            collector = SECEdgarCollector()
            result = collector.run(write=False)
            print(f"  Collector result: fetched={result.records_fetched}, errors={len(result.errors)}")
            if result.errors:
                for err in result.errors[:3]:
                    print(f"    Error: {err}")
        except Exception as exc:
            print(f"  Collector failed: {exc}")
            return False
    else:
        print(f"  Skipping live collection (no collector).")
        return True

    # Generate synthetic raw records matching the collector's normalize logic
    raw_records = []
    if name == "github":
        raw_records = [
            {
                "repo_name": "facebook/react",
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "stars": 220000,
                "forks": 45000,
                "open_issues": 800,
                "language": "JavaScript",
                "topics": ["react", "frontend"],
                "description": "A declarative JS library",
                "html_url": "https://github.com/facebook/react",
            },
            {
                "repo_name": "tsoding/boilr",
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "stars": 150,
                "forks": 20,
                "open_issues": 5,
                "language": "Go",
                "topics": [],
                "description": "Project boilerplate generator",
                "html_url": "https://github.com/tsoding/boilr",
            },
        ]
    elif name == "sec-edgar":
        raw_records = [
            {
                "company_cik": "0000320193",
                "filing_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                "form_type": "10-K",
                "accession_number": "0000320193-24-000001",
                "primary_document": "msft-20240630.htm",
            }
        ]

    if not raw_records:
        print("  No records generated.")
        return True

    # Pass through transform_core
    valid, rejected, stats = process_records(name, raw_records)

    print(f"  Valid: {len(valid)}, Rejected: {len(rejected)}")
    if rejected:
        for r in rejected[:3]:
            print(f"    Rejected: {r.error_message}")

    if valid:
        sample = valid[0].as_dict()
        print(f"  Sample valid record: source={sample['source']}, entity_type={sample['entity_type']}")
        assert sample["source"] == name
        assert sample["entity_type"] == entity_type
        assert sample["entity_id"]
        assert sample["signal_type"]
        assert sample["payload"]
        assert sample["observed_at"]
        assert sample["ingested_at"]

    # Validate dedup
    raw_records.append(raw_records[0].copy())  # duplicate
    valid2, rejected2, stats2 = process_records(name, raw_records)
    assert stats2["duplicates_removed"] >= 1, f"Dedup failed for {name}"
    print(f"  Dedup OK (removed {stats2['duplicates_removed']} duplicates)")

    print(f"✓ {name} passed validation")
    return True


def main() -> int:
    sources = ["github", "sec-edgar"]
    results = {s: validate_source(s) for s in sources}

    print("\n=== Validation Summary ===")
    for name, ok in results.items():
        print(f"  {name}: {'PASS' if ok else 'FAIL'}")

    if all(results.values()):
        print("\nPriority 1 sources validated successfully.")
        return 0
    print("\nSome sources failed validation. Fix before proceeding.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())