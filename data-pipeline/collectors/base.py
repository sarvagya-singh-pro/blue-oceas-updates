"""
Base collector class and shared utilities for all external data sources.
"""

from __future__ import annotations

import abc
import hashlib
import json
import logging
import os
import random
import time
from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone
from typing import Any, Optional

logger = logging.getLogger(__name__)


@dataclass
class CollectionResult:
    """Result of a collection run for a single source."""
    source: str
    records_fetched: int = 0
    records_written: int = 0
    errors: list[str] = field(default_factory=list)
    started_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    finished_at: Optional[datetime] = None

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        data["started_at"] = self.started_at.isoformat()
        data["finished_at"] = self.finished_at.isoformat() if self.finished_at else None
        return data


class RateLimiter:
    """Token-bucket style rate limiter with exponential backoff."""

    def __init__(self, calls_per_minute: int, jitter_seconds: float = 1.0):
        self.calls_per_minute = calls_per_minute
        self.jitter_seconds = jitter_seconds
        self.tokens = calls_per_minute
        self.last_refill = time.time()
        self.min_interval = 60.0 / calls_per_minute if calls_per_minute > 0 else 0

    def _refill(self) -> None:
        now = time.time()
        elapsed = now - self.last_refill
        if elapsed >= 60:
            self.tokens = self.calls_per_minute
            self.last_refill = now
        else:
            self.tokens = min(
                self.calls_per_minute,
                self.tokens + (elapsed / 60.0) * self.calls_per_minute,
            )

    def wait(self, max_retries: int = 5, backoff_base: float = 1.0) -> None:
        """Wait if rate limit is exceeded, with exponential backoff."""
        for attempt in range(max_retries):
            self._refill()
            if self.tokens >= 1.0:
                self.tokens -= 1.0
                jitter = random.uniform(0, self.jitter_seconds)
                time.sleep(jitter)
                return
            wait_time = backoff_base * (2 ** attempt)
            logger.warning(
                "Rate limit hit for %s, backing off %.1fs (attempt %d)",
                self.__class__.__name__,
                wait_time,
                attempt + 1,
            )
            time.sleep(wait_time)
        raise RuntimeError(f"Rate limit exceeded after {max_retries} retries")


class BaseCollector(abc.ABC):
    """
    Abstract base class for all source-specific collectors.

    Subclasses must implement:
      - fetch() -> list[dict[str, Any]]
      - normalize(raw: dict) -> dict[str, Any] (common schema fields)
    """

    source_name: str = ""
    entity_type: str = ""
    signal_type: str = ""

    def __init__(self, project_id: Optional[str] = None) -> None:
        self.project_id = project_id or os.environ.get("PROJECT_ID", "")
        self.raw_bucket = os.environ.get(
            "RAW_DATA_BUCKET",
            f"{self.project_id}-raw-data" if self.project_id else "",
        )
        self.rate_limiter = RateLimiter(calls_per_minute=self.rate_limit_per_minute())

    # ------------------------------------------------------------------ Config
    @abc.abstractmethod
    def rate_limit_per_minute(self) -> int:
        """Return the API's rate limit (calls per minute)."""
        ...

    @abc.abstractmethod
    def fetch(self, target_date: Optional[datetime] = None) -> list[dict[str, Any]]:
        """Fetch raw records from the external source. Returns list of dicts."""
        ...

    @abc.abstractmethod
    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        """Map a raw record to the common Phase 5 schema fields."""
        ...

    # ---------------------------------------------------------------- Helpers
    def _make_common_record(
        self,
        entity_id: str,
        observed_at: datetime,
        payload: dict[str, Any],
        ingested_at: Optional[datetime] = None,
    ) -> dict[str, Any]:
        ingested = ingested_at or datetime.now(timezone.utc)
        return {
            "source": self.source_name,
            "entity_type": self.entity_type,
            "entity_id": entity_id,
            "signal_type": self.signal_type,
            "payload": payload,
            "observed_at": observed_at.isoformat(),
            "ingested_at": ingested.isoformat(),
        }

    def _dedup_key(self, record: dict[str, Any]) -> str:
        key = "||".join(
            [
                record.get("source", ""),
                str(record.get("entity_id", "")),
                record.get("signal_type", ""),
                record.get("observed_at", ""),
            ]
        )
        return hashlib.sha256(key.encode("utf-8")).hexdigest()

    # ---------------------------------------------------------------- GCS I/O
    def write_to_gcs(self, records: list[dict[str, Any]]) -> str:
        """Write records to GCS raw landing zone, partitioned by ingestion date."""
        try:
            from google.cloud import storage
        except ImportError as exc:
            raise RuntimeError("google-cloud-storage is required for GCS writes") from exc

        if not self.raw_bucket:
            raise RuntimeError("RAW_DATA_BUCKET or PROJECT_ID not configured")

        client = storage.Client(project=self.project_id)
        bucket = client.bucket(self.raw_bucket)

        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        blob_path = f"{self.source_name}/dt={today}/{self.source_name}_{ts}.json"
        blob = bucket.blob(blob_path)

        content = "\n".join(json.dumps(r) for r in records)
        blob.upload_from_string(content, content_type="application/json")
        gcs_uri = f"gs://{self.raw_bucket}/{blob_path}"
        logger.info("Wrote %d records to %s", len(records), gcs_uri)
        return gcs_uri

    # ---------------------------------------------------------------- Run
    def run(
        self,
        target_date: Optional[datetime] = None,
        write: bool = True,
    ) -> CollectionResult:
        """End-to-end collection run: fetch → normalize → dedup → GCS."""
        result = CollectionResult(source=self.source_name)
        try:
            logger.info("Starting collection for %s", self.source_name)
            raw_records = self.fetch(target_date=target_date)
            result.records_fetched = len(raw_records)
            logger.info("Fetched %d raw records for %s", result.records_fetched, self.source_name)

            seen: set[str] = set()
            normalized: list[dict[str, Any]] = []
            for raw in raw_records:
                try:
                    record = self.normalize(raw)
                except Exception as exc:  # noqa: BLE001
                    result.errors.append(f"normalize error: {exc}")
                    continue
                key = self._dedup_key(record)
                if key in seen:
                    continue
                seen.add(key)
                normalized.append(record)

            result.records_written = len(normalized)
            if write and normalized:
                self.write_to_gcs(normalized)

            result.finished_at = datetime.now(timezone.utc)
            logger.info(
                "Completed %s: fetched=%d written=%d errors=%d",
                self.source_name,
                result.records_fetched,
                result.records_written,
                len(result.errors),
            )
            return result
        except Exception as exc:  # noqa: BLE001
            logger.error("Collection failed for %s: %s", self.source_name, exc, exc_info=True)
            result.errors.append(str(exc))
            result.finished_at = datetime.now(timezone.utc)
            return result