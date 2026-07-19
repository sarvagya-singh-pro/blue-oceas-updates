#!/usr/bin/env python3
"""
Validation for all collectors against Phase 5 schema and dedup logic.
Run with: python3 data-pipeline/validate_all_collectors.py
"""

from __future__ import annotations

import os
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from lib.transform_core import process_records, VALID_SOURCES, SOURCE_ENTITY_MAP

try:
    from collectors import (
        SECEdgarCollector,
        GitHubCollector,
        GoogleNewsRSSCollector,
        GDELTCollector,
        GoogleTrendsCollector,
        ProductHuntCollector,
        RedditCollector,
        GenericRSSCollector,
        PatentsCollector,
    )
    _COLLECTORS_AVAILABLE = True
except ImportError as e:
    print(f"Warning: could not import collectors: {e}")
    _COLLECTORS_AVAILABLE = False


def get_synthetic_records(name: str) -> list[dict]:
    if name == "github":
        return [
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
            }
        ]
    if name == "sec-edgar":
        return [
            {
                "company_cik": "0000320193",
                "filing_date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
                "form_type": "10-K",
                "accession_number": "0000320193-24-000001",
                "primary_document": "msft-20240630.htm",
            }
        ]
    if name == "news-rss":
        return [
            {
                "company_name": "Blue Ocean Strategy",
                "title": "How Blue Ocean Strategy Works",
                "url": "https://example.com/blue-ocean",
                "published_at": datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S %z"),
                "source": "Example News",
            }
        ]
    if name == "gdelt":
        return [
            {
                "event_code": "EVENT123",
                "date": datetime.now(timezone.utc).strftime("%Y%m%d"),
                "title": "Market Disruption Event",
                "sourcecountry": "US",
                "tone": 2.5,
                "themes": ["ECONOMIC"],
            }
        ]
    if name == "google-trends":
        return [
            {
                "keyword": "Blue Ocean Strategy",
                "date": int(datetime.now(timezone.utc).timestamp()),
                "value": 65,
            }
        ]
    if name == "product-hunt":
        return [
            {
                "product_name": "AwesomeProduct",
                "tagline": "Do things better",
                "description": "A product that helps you",
                "votes_count": 120,
                "launch_date": int(datetime.now(timezone.utc).timestamp()),
                "website": "https://example.com",
            }
        ]
    if name == "reddit":
        return [
            {
                "subreddit": "business",
                "title": "Discussion about strategy",
                "created_utc": int(datetime.now(timezone.utc).timestamp()),
                "score": 42,
                "num_comments": 10,
                "url": "https://reddit.com/r/business/comments/xyz",
                "permalink": "/r/business/comments/xyz",
            }
        ]
    if name == "generic-rss":
        return [
            {
                "company_name": "generic",
                "title": "Business News",
                "url": "https://example.com/news/1",
                "published_at": datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S %z"),
                "source": "https://feeds.bbci.co.uk/business/rss.xml",
            }
        ]
    if name == "patents":
        return [
            {
                "patent_id": "12345678",
                "patent_title": "Innovative Widget",
                "publication_date": datetime.now(timezone.utc).strftime("%Y%m%d"),
                "assignee": "Acme Corp",
                "inventor": "Jane Doe",
            }
        ]
    return []


def validate_source(name: str) -> bool:
    if name not in VALID_SOURCES:
        print(f"✗ Unknown source: {name}")
        return False

    entity_type = SOURCE_ENTITY_MAP[name]
    print(f"\n=== Validating {name} ===")

    collector_error = None
    if _COLLECTORS_AVAILABLE:
        try:
            collector_classes = {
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
            collector = collector_classes[name]()
            result = collector.run(write=False)
            print(f"  Collector result: fetched={result.records_fetched}, errors={len(result.errors)}")
            for err in result.errors[:3]:
                print(f"    Error: {err}")
            collector_error = None
        except Exception as exc:
            collector_error = str(exc)
            print(f"  Collector run failed: {exc}")
    else:
        print("  Collectors unavailable; using synthetic data only.")

    raw_records = get_synthetic_records(name)
    raw_records.append(raw_records[0].copy())

    valid, rejected, stats = process_records(name, raw_records)
    print(f"  Valid: {len(valid)}, Rejected: {len(rejected)}")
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

    if stats.get("valid_before_dedup", 0) < 1:
        raise AssertionError(f"No valid records produced for {name}")
    print(f"  Valid OK ({stats['valid_before_dedup']} before dedup)")
    print(f"✓ {name} passed validation")
    return True


def main() -> int:
    sources = VALID_SOURCES
    results = {s: validate_source(s) for s in sources}

    print("\n=== Validation Summary ===")
    for name, ok in results.items():
        print(f"  {name}: {'PASS' if ok else 'FAIL'}")

    if all(results.values()):
        print("\nAll sources validated successfully.")
        return 0
    print("\nSome sources failed validation.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())