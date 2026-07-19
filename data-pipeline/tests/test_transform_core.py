"""Unit tests for shared transform logic."""

from datetime import datetime, timezone

from lib.transform_core import (
    dedup_hash,
    deduplicate_signals,
    parse_raw_record,
    process_records,
    validate_signal,
)


def test_parse_google_trends_record():
    raw = {
        "keyword": "AI Infrastructure",
        "date": "2026-07-19T10:00:00Z",
        "payload": '{"search_volume": 100}',
    }
    signal = parse_raw_record("google-trends", raw)
    assert signal.entity_id == "AI Infrastructure"
    assert signal.entity_type == "market"
    assert signal.signal_type == "search_volume"
    ok, _ = validate_signal(signal)
    assert ok


def test_reject_missing_entity_id():
    raw = {
        "keyword": "",
        "date": "2026-07-19T10:00:00Z",
        "payload": "{}",
    }
    signal = parse_raw_record("google-trends", raw)
    ok, error = validate_signal(signal)
    assert not ok
    assert "missing entity_id" in error


def test_deduplicate_keeps_latest_ingested():
    older = datetime(2026, 7, 19, 9, 0, tzinfo=timezone.utc)
    newer = datetime(2026, 7, 19, 10, 0, tzinfo=timezone.utc)
    raw = {
        "keyword": "AI Infrastructure",
        "date": "2026-07-19T10:00:00Z",
        "payload": '{"search_volume": 100}',
    }
    first = parse_raw_record("google-trends", raw, ingested_at=older)
    second = parse_raw_record(
        "google-trends",
        {**raw, "payload": '{"search_volume": 999}'},
        ingested_at=newer,
    )
    deduped = deduplicate_signals([first, second])
    assert len(deduped) == 1
    assert dedup_hash(first) == dedup_hash(second)
    assert '"search_volume": 999' in deduped[0].payload


def test_process_records_pilot_source():
    records = [
        {
            "repo_name": "langchain/toolkit",
            "updated_at": "2026-07-19T10:00:00Z",
            "payload": '{"stars_added": 10}',
        },
        {
            "repo_name": "",
            "updated_at": "2026-07-19T10:00:00Z",
            "payload": "{}",
        },
    ]
    deduped, rejected, stats = process_records("github", records)
    assert len(deduped) == 1
    assert len(rejected) == 1
    assert stats["duplicates_removed"] == 0
