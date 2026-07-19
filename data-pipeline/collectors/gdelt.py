"""
GDELT collector.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc"


class GDELTCollector(BaseCollector):
    source_name = "gdelt"
    entity_type = "market"
    signal_type = "global_event"

    def rate_limit_per_minute(self) -> int:
        return 10

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        day = (target_date or datetime.now(timezone.utc)).strftime("%Y%m%d")
        params = {
            "query": "Blue Ocean Strategy OR market disruption",
            "mode": "artlist",
            "maxrecords": 50,
            "sort": "datedesc",
            "daterange": f"{day} to {day}",
            "format": "json",
            "trans": "go",
        }
        self.rate_limiter.wait()
        try:
            resp = requests.get(GDELT_DOC_URL, params=params, timeout=20)
            if resp.status_code == 200:
                try:
                    data = resp.json()
                    if isinstance(data, list):
                        return data
                except ValueError:
                    pass
        except Exception as exc:
            logger.warning("GDELT fetch failed: %s", exc)
        return []

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        entity_id = raw.get("documentidentifier") or raw.get("sourcecountry") or "unknown"
        date_str = raw.get("date") or datetime.now(timezone.utc).strftime("%Y%m%d")
        try:
            if "T" in str(date_str):
                observed_at = datetime.fromisoformat(str(date_str).replace("Z", "+00:00"))
            else:
                observed_at = datetime.strptime(str(date_str)[:8], "%Y%m%d").replace(tzinfo=timezone.utc)
        except Exception:
            observed_at = datetime.now(timezone.utc)
        payload = {
            "title": raw.get("title"),
            "source_url": raw.get("documentidentifier"),
            "source_country": raw.get("sourcecountry"),
            "tone": raw.get("tone"),
            "themes": raw.get("themes", []),
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )