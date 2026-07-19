"""
Google Trends collector.
"""

from __future__ import annotations

import logging
import os
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

GOOGLE_TRENDS_URL = "https://api.apilayer.com/google_trends/explore"


class GoogleTrendsCollector(BaseCollector):
    source_name = "google-trends"
    entity_type = "market"
    signal_type = "search_volume"

    def rate_limit_per_minute(self) -> int:
        return 10

    def _get_token(self) -> str | None:
        return os.environ.get("APILAYER_API_KEY") or os.environ.get("GOOGLE_TRENDS_API_KEY")

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        token = self._get_token()
        if not token:
            logger.warning("APILAYER_API_KEY is not configured; returning empty dataset")
            return []
        keywords = ["Blue Ocean Strategy", "Competitive Intelligence"]
        raw_records: list[dict[str, Any]] = []
        for kw in keywords:
            self.rate_limiter.wait()
            params = {"comparisonItem": [{"keyword": kw, "geo": "US", "time": "today 12-m"}], "category": 0, "property": ""}
            headers = {"apikey": token}
            try:
                resp = requests.post(GOOGLE_TRENDS_URL, json=params, headers=headers, timeout=15)
                if resp.status_code != 200:
                    logger.warning("Google Trends error for %s: %s", kw, resp.status_code)
                    continue
                data = resp.json()
                timeline = (((data.get("default", {}) or {}).get("timelineData", []) or [{}])[0].get("values", []) or [])
                for row in timeline:
                    raw_records.append({
                        "keyword": kw,
                        "date": row.get("time"),
                        "value": row.get("value"),
                    })
            except Exception as exc:
                logger.warning("Google Trends fetch failed for %s: %s", kw, exc)
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        keyword = raw.get("keyword") or "unknown"
        entity_id = keyword
        ts = raw.get("date")
        if isinstance(ts, (int, float)):
            observed_at = datetime.fromtimestamp(int(ts), tz=timezone.utc)
        else:
            observed_at = datetime.now(timezone.utc)
        payload = {
            "keyword": keyword,
            "value": raw.get("value"),
            "source": "google_trends_api",
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )