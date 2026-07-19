"""
Pure-Python signal transform logic shared by Spark ETL and local validation.

Keeps parse/normalize/validate/dedup rules in one place so the pilot sources
(google-trends, news-rss, github) can be validated without Dataproc.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Optional

VALID_SOURCES = [
    "google-trends",
    "news-rss",
    "github",
    "reddit",
    "gdelt",
    "sec-edgar",
    "product-hunt",
    "patents",
]

PILOT_SOURCES = ["google-trends", "news-rss", "github"]

VALID_ENTITY_TYPES = ["company", "investor", "technology", "market"]

SOURCE_ENTITY_MAP = {
    "google-trends": "market",
    "news-rss": "company",
    "github": "technology",
    "reddit": "market",
    "gdelt": "market",
    "sec-edgar": "company",
    "product-hunt": "technology",
    "patents": "technology",
}

SOURCE_SIGNAL_MAP = {
    "google-trends": "search_volume",
    "news-rss": "news_mention",
    "github": "repo_activity",
    "reddit": "social_discussion",
    "gdelt": "global_event",
    "sec-edgar": "sec_filing",
    "product-hunt": "product_launch",
    "patents": "patent_grant",
}

SOURCE_PARSE_FIELDS = {
    "google-trends": ("keyword", "date"),
    "news-rss": ("company_name", "published_at"),
    "github": ("repo_name", "updated_at"),
    "reddit": ("subreddit", "created_utc"),
    "gdelt": ("event_code", "date"),
    "sec-edgar": ("company_cik", "filing_date"),
    "product-hunt": ("product_name", "launch_date"),
    "patents": ("patent_id", "publication_date"),
}


@dataclass
class NormalizedSignal:
    source: str
    entity_type: str
    entity_id: str
    signal_type: str
    payload: str
    observed_at: datetime
    ingested_at: datetime

    def as_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "entity_type": self.entity_type,
            "entity_id": self.entity_id,
            "signal_type": self.signal_type,
            "payload": self.payload,
            "observed_at": self.observed_at.isoformat(),
            "ingested_at": self.ingested_at.isoformat(),
        }


@dataclass
class RejectedSignal(NormalizedSignal):
    error_message: str = ""

    def as_dict(self) -> dict[str, Any]:
        data = super().as_dict()
        data["error_message"] = self.error_message
        return data


def parse_timestamp(value: Any) -> Optional[datetime]:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)):
        try:
            return datetime.fromtimestamp(int(value), tz=timezone.utc)
        except (OSError, ValueError, OverflowError):
            return None
    if not isinstance(value, str) or not value.strip():
        return None
    text = value.strip()
    normalized = text.replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(normalized)
    except ValueError:
        try:
            from email.utils import parsedate_to_datetime
            parsed = parsedate_to_datetime(text)
        except Exception:
            parsed = None
    if parsed is None:
        try:
            return datetime.strptime(text, "%Y%m%d").replace(tzinfo=timezone.utc)
        except ValueError:
            return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)


def normalize_payload(payload: Any) -> str:
    if payload is None:
        return "{}"
    if isinstance(payload, str):
        stripped = payload.strip()
        if not stripped:
            return "{}"
        try:
            json.loads(stripped)
            return stripped
        except json.JSONDecodeError:
            return json.dumps({"raw": payload})
    return json.dumps(payload)


def parse_raw_record(source: str, raw: dict[str, Any], ingested_at: Optional[datetime] = None) -> NormalizedSignal:
    if source not in SOURCE_PARSE_FIELDS:
        raise ValueError(f"Unknown source: {source}")

    entity_field, time_field = SOURCE_PARSE_FIELDS[source]
    ingested = ingested_at or datetime.now(timezone.utc)

    return NormalizedSignal(
        source=source,
        entity_type=SOURCE_ENTITY_MAP[source],
        entity_id=str(raw.get(entity_field, "") or "").strip(),
        signal_type=SOURCE_SIGNAL_MAP[source],
        payload=normalize_payload(raw.get("payload")),
        observed_at=parse_timestamp(raw.get(time_field)) or datetime.min.replace(tzinfo=timezone.utc),
        ingested_at=ingested,
    )


def validate_signal(signal: NormalizedSignal) -> tuple[bool, str]:
    errors: list[str] = []

    if signal.source not in VALID_SOURCES:
        errors.append("invalid source")
    if signal.entity_type not in VALID_ENTITY_TYPES:
        errors.append("invalid entity_type")
    if not signal.entity_id:
        errors.append("missing entity_id")
    if not signal.signal_type:
        errors.append("missing signal_type")
    if not signal.payload:
        errors.append("missing payload")
    if signal.observed_at == datetime.min.replace(tzinfo=timezone.utc):
        errors.append("missing observed_at")

    if errors:
        return False, "; ".join(errors)
    return True, ""


def dedup_hash(signal: NormalizedSignal) -> str:
    key = "||".join(
        [
            signal.source,
            signal.entity_id,
            signal.signal_type,
            signal.observed_at.isoformat(),
        ]
    )
    return hashlib.sha256(key.encode("utf-8")).hexdigest()


def deduplicate_signals(signals: list[NormalizedSignal]) -> list[NormalizedSignal]:
    """Keep the most recently ingested record per dedup key."""
    best_by_hash: dict[str, NormalizedSignal] = {}
    for signal in signals:
        key = dedup_hash(signal)
        existing = best_by_hash.get(key)
        if existing is None or signal.ingested_at >= existing.ingested_at:
            best_by_hash[key] = signal
    return list(best_by_hash.values())


def process_records(
    source: str,
    raw_records: list[dict[str, Any]],
    ingested_at: Optional[datetime] = None,
) -> tuple[list[NormalizedSignal], list[RejectedSignal], dict[str, int]]:
    valid: list[NormalizedSignal] = []
    rejected: list[RejectedSignal] = []

    for raw in raw_records:
        try:
            normalized = parse_raw_record(source, raw, ingested_at=ingested_at)
        except Exception as exc:  # noqa: BLE001 - surface parse failures to dead-letter
            rejected.append(
                RejectedSignal(
                    source=source,
                    entity_type=SOURCE_ENTITY_MAP.get(source, "market"),
                    entity_id=str(raw.get("entity_id", "")),
                    signal_type=SOURCE_SIGNAL_MAP.get(source, "unknown"),
                    payload=normalize_payload(raw.get("payload")),
                    observed_at=datetime.now(timezone.utc),
                    ingested_at=ingested_at or datetime.now(timezone.utc),
                    error_message=f"parse error: {exc}",
                )
            )
            continue

        ok, error_message = validate_signal(normalized)
        if ok:
            valid.append(normalized)
        else:
            rejected.append(
                RejectedSignal(
                    source=normalized.source,
                    entity_type=normalized.entity_type,
                    entity_id=normalized.entity_id,
                    signal_type=normalized.signal_type,
                    payload=normalized.payload,
                    observed_at=normalized.observed_at,
                    ingested_at=normalized.ingested_at,
                    error_message=error_message,
                )
            )

    deduped = deduplicate_signals(valid)
    stats = {
        "valid_before_dedup": len(valid),
        "duplicates_removed": len(valid) - len(deduped),
    }
    return deduped, rejected, stats
