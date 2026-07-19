"""
Google News RSS collector.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

import requests
import xml.etree.ElementTree as ET

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

GOOGLE_NEWS_RSS_URL = "https://news.google.com/rss/search"


class GoogleNewsRSSCollector(BaseCollector):
    source_name = "news-rss"
    entity_type = "company"
    signal_type = "news_mention"

    def rate_limit_per_minute(self) -> int:
        return 30

    def _fetch_news(self, query: str) -> list[dict[str, Any]]:
        params = {"q": query, "hl": "en-US", "gl": "US", "ceid": "US:en"}
        self.rate_limiter.wait()
        resp = requests.get(GOOGLE_NEWS_RSS_URL, params=params, timeout=15)
        if resp.status_code != 200:
            logger.warning("Google News RSS error for %s: %s", query, resp.status_code)
            return []

        root = ET.fromstring(resp.content)
        records: list[dict[str, Any]] = []
        for item in root.findall(".//item"):
            title = item.findtext("title", "")
            link = item.findtext("link", "")
            pub_date = item.findtext("pubDate", "")
            source_el = item.find("source")
            source_name = source_el.text if source_el is not None else ""
            records.append({
                "company_name": query,
                "title": title,
                "url": link,
                "published_at": pub_date,
                "source": source_name,
            })
        return records

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        queries = [
            "Blue Ocean Strategy",
            "Competitive Intelligence",
            "Market Disruption",
        ]
        raw_records: list[dict[str, Any]] = []
        for q in queries:
            items = self._fetch_news(q)
            raw_records.extend(items)
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        entity_id = raw.get("company_name") or raw.get("source") or "unknown"
        pub_date = raw.get("published_at") or datetime.now(timezone.utc).isoformat()
        try:
            from email.utils import parsedate_to_datetime
            observed_at = parsedate_to_datetime(pub_date)
        except Exception:
            observed_at = datetime.now(timezone.utc)

        payload = {
            "title": raw.get("title"),
            "source_url": raw.get("url"),
            "publisher": raw.get("source"),
            "published_at": pub_date,
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )