"""
Generic RSS feeds collector.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

import requests
import xml.etree.ElementTree as ET

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)


class GenericRSSCollector(BaseCollector):
    source_name = "generic-rss"
    entity_type = "market"
    signal_type = "news_mention"

    def rate_limit_per_minute(self) -> int:
        return 30

    def _parse_feed(self, url: str) -> list[dict[str, Any]]:
        self.rate_limiter.wait()
        try:
            resp = requests.get(url, timeout=15)
            if resp.status_code != 200:
                logger.warning("RSS feed error %s: %s", url, resp.status_code)
                return []
            root = ET.fromstring(resp.content)
            records: list[dict[str, Any]] = []
            for item in root.findall(".//item"):
                title = item.findtext("title", "")
                link = item.findtext("link", "")
                pub_date = item.findtext("pubDate", "")
                records.append({
                    "company_name": "generic",
                    "title": title,
                    "url": link,
                    "published_at": pub_date,
                    "source": url,
                })
            return records
        except Exception as exc:
            logger.warning("RSS fetch failed for %s: %s", url, exc)
            return []

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        feeds = os.environ.get("GENERIC_RSS_FEEDS", "").split(",")
        if not feeds:
            feeds = [
                "https://feeds.bbci.co.uk/business/rss.xml",
                "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
            ]
        raw_records: list[dict[str, Any]] = []
        for url in feeds:
            url = url.strip()
            if not url:
                continue
            raw_records.extend(self._parse_feed(url))
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        entity_id = raw.get("source") or raw.get("company_name") or "unknown"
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