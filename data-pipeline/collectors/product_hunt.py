"""
Product Hunt collector.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

PRODUCT_HUNT_GRAPHQL = "https://api.producthunt.com/v2/api/graphql"


class ProductHuntCollector(BaseCollector):
    source_name = "product-hunt"
    entity_type = "technology"
    signal_type = "product_launch"

    def rate_limit_per_minute(self) -> int:
        return 10

    def _get_token(self) -> str:
        token = os.environ.get("PRODUCT_HUNT_TOKEN")
        if not token:
            raise RuntimeError("PRODUCT_HUNT_TOKEN is not configured")
        return token

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        import os

        token = self._get_token()
        self.rate_limiter.wait()
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        query = """
        query {
          posts(order: VOTES, first: 20) {
            edges {
              node {
                id
                name
                tagline
                description
                votesCount
                createdAtAt
                website
                productLinks { url }
              }
            }
          }
        }
        """
        raw_records: list[dict[str, Any]] = []
        try:
            resp = requests.post(PRODUCT_HUNT_GRAPHQL, json={"query": query}, headers=headers, timeout=15)
            if resp.status_code != 200:
                logger.warning("Product Hunt error: %s", resp.status_code)
                return raw_records
            data = resp.json()
            edges = (((data.get("data", {}) or {}).get("posts", {}) or {}).get("edges", []) or [])
            for edge in edges:
                node = edge.get("node") or {}
                raw_records.append({
                    "product_name": node.get("name"),
                    "tagline": node.get("tagline"),
                    "description": node.get("description"),
                    "votes_count": node.get("votesCount"),
                    "launch_date": node.get("createdAtAt"),
                    "website": node.get("website"),
                    "product_links": node.get("productLinks"),
                })
        except Exception as exc:
            logger.warning("Product Hunt fetch failed: %s", exc)
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        product_name = raw.get("product_name") or "unknown"
        entity_id = product_name
        ts = raw.get("launch_date")
        if isinstance(ts, (int, float)):
            observed_at = datetime.fromtimestamp(int(ts), tz=timezone.utc)
        else:
            observed_at = datetime.now(timezone.utc)
        payload = {
            "name": product_name,
            "tagline": raw.get("tagline"),
            "description": raw.get("description"),
            "votes_count": raw.get("votes_count"),
            "website": raw.get("website"),
            "source_url": raw.get("website"),
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )