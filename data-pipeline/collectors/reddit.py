"""
Reddit API collector.
"""

from __future__ import annotations

import logging
import os
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

REDDIT_API_URL = "https://www.reddit.com/r/search/search.json"


class RedditCollector(BaseCollector):
    source_name = "reddit"
    entity_type = "market"
    signal_type = "social_discussion"

    def rate_limit_per_minute(self) -> int:
        return 10

    def _headers(self) -> dict[str, str]:
        user_agent = os.environ.get("REDDIT_USER_AGENT", "BlueOcean/1.0")
        token = os.environ.get("REDDIT_API_TOKEN") or os.environ.get("REDDIT_REFRESH_TOKEN")
        headers = {"User-Agent": user_agent}
        if token:
            headers["Authorization"] = f"bearer {token}"
        return headers

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        import os

        queries = [
            "Blue Ocean Strategy",
            "Competitive Intelligence",
        ]
        raw_records: list[dict[str, Any]] = []
        for q in queries:
            self.rate_limiter.wait()
            params = {
                "q": q,
                "sort": "new",
                "limit": 25,
                "restrict_sr": 1,
                "raw_json": 1,
            }
            try:
                resp = requests.get(REDDIT_API_URL, params=params, headers=self._headers(), timeout=15)
                if resp.status_code != 200:
                    logger.warning("Reddit error for %s: %s", q, resp.status_code)
                    continue
                data = resp.json()
                children = (((data.get("data", {}) or {}).get("children", []) or []))
                for child in children:
                    post = child.get("data") or {}
                    raw_records.append({
                        "subreddit": post.get("subreddit"),
                        "title": post.get("title"),
                        "created_utc": post.get("created_utc"),
                        "score": post.get("score"),
                        "num_comments": post.get("num_comments"),
                        "url": post.get("url"),
                        "permalink": f"https://reddit.com{post.get('permalink', '')}",
                    })
            except Exception as exc:
                logger.warning("Reddit fetch failed for %s: %s", q, exc)
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        entity_id = raw.get("subreddit") or raw.get("permalink", "unknown")
        created_utc = raw.get("created_utc")
        if isinstance(created_utc, (int, float)):
            observed_at = datetime.fromtimestamp(int(created_utc), tz=timezone.utc)
        else:
            observed_at = datetime.now(timezone.utc)
        payload = {
            "title": raw.get("title"),
            "score": raw.get("score"),
            "num_comments": raw.get("num_comments"),
            "source_url": raw.get("permalink") or raw.get("url"),
            "published_at": observed_at.isoformat() if observed_at else None,
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )