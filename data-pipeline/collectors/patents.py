"""
Patents collector.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

PATENTS_API_URL = "https://api.patentsview.org/patents/query"


class PatentsCollector(BaseCollector):
    source_name = "patents"
    entity_type = "technology"
    signal_type = "patent_grant"

    def rate_limit_per_minute(self) -> int:
        return 10

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        day = (target_date or datetime.now(timezone.utc)).strftime("%Y-%m-%d")
        query = {
            "q": {"_and": [{"patent_date": day}, {"patent_type": "grant"}]},
            "f": ["patent_number", "patent_title", "patent_date", "assignee_organization", "inventor_name"],
            "o": {"per_page": 50, "page": 1},
        }
        self.rate_limiter.wait()
        try:
            resp = requests.post(PATENTS_API_URL, json=query, timeout=20)
            if resp.status_code != 200:
                logger.warning("PatentsView error: %s", resp.status_code)
                return []
            data = resp.json()
            patents = (((data.get("patents", {}) or {}).get("patent", []) or []))
            raw_records: list[dict[str, Any]] = []
            for p in patents:
                raw_records.append({
                    "patent_id": p.get("patent_number") or p.get("id"),
                    "patent_title": p.get("patent_title"),
                    "publication_date": p.get("patent_date"),
                    "assignee": (((p.get("assignee") or [{}])[0].get("assignee_organization") or (((p.get("assignee") or [{}])[0].get("assignee_individual_name"))))),
                    "inventor": (((p.get("inventor") or [{}])[0].get("inventor_name"))),
                })
            return raw_records
        except Exception as exc:
            logger.warning("Patents fetch failed: %s", exc)
            return []

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        patent_id = raw.get("patent_id") or "unknown"
        entity_id = patent_id
        date_str = raw.get("publication_date") or datetime.now(timezone.utc).isoformat()
        try:
            if len(str(date_str)) == 8 and str(date_str).isdigit():
                observed_at = datetime.strptime(str(date_str), "%Y%m%d").replace(tzinfo=timezone.utc)
            else:
                observed_at = datetime.fromisoformat(str(date_str).replace("Z", "+00:00"))
        except Exception:
            observed_at = datetime.now(timezone.utc)
        payload = {
            "title": raw.get("patent_title"),
            "assignee": raw.get("assignee"),
            "inventor": raw.get("inventor"),
            "patent_id": patent_id,
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )