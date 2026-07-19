"""
GitHub API collector.
"""

from __future__ import annotations

import logging
import os
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)


class GitHubCollector(BaseCollector):
    source_name = "github"
    entity_type = "technology"
    signal_type = "repo_activity"

    def rate_limit_per_minute(self) -> int:
        # Authenticated GitHub API limit: 5000 requests/hour
        return 80

    def _get_token(self) -> str | None:
        return os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        token = self._get_token()
        if not token:
            logger.warning("GITHUB_TOKEN is not configured; returning empty dataset")
            return []
        headers = {
            "Authorization": f"token {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }

        # Collect both user repos and organization repos
        repos: list[dict[str, Any]] = []

        # 1) Authenticated user's own repos (recently updated)
        self.rate_limiter.wait()
        user_resp = requests.get("https://api.github.com/user/repos", headers=headers, params={"per_page": 50, "sort": "updated", "direction": "desc"})
        if user_resp.status_code == 200:
            repos.extend(user_resp.json())

        # 2) Pinned repos metadata through search (lightly sampled)
        self.rate_limiter.wait()
        search_resp = requests.get("https://api.github.com/search/repositories", headers=headers, params={"q": "stars:>1000", "sort": "stars", "order": "desc", "per_page": 10})
        if search_resp.status_code == 200:
            data = search_resp.json()
            for item in data.get("items", [])[:10]:
                if item.get("full_name") not in {r.get("full_name") for r in repos}:
                    repos.append(item)

        raw_records: list[dict[str, Any]] = []
        for repo in repos:
            owner = repo.get("owner", {}).get("login") or repo.get("full_name", "").split("/")[0]
            name = repo.get("name") or repo.get("full_name", "").split("/")[-1]
            full_name = repo.get("full_name") or f"{owner}/{name}"
            updated_at = repo.get("updated_at") or repo.get("pushed_at") or datetime.now(timezone.utc).isoformat()

            raw_records.append({
                "repo_name": full_name,
                "updated_at": updated_at,
                "stars": repo.get("stargazers_count"),
                "forks": repo.get("forks_count"),
                "open_issues": repo.get("open_issues_count"),
                "language": repo.get("language"),
                "topics": repo.get("topics", []),
                "description": repo.get("description"),
                "html_url": repo.get("html_url"),
            })

        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        entity_id = raw.get("repo_name") or raw.get("html_url", "unknown")
        observed_at = raw.get("updated_at") or datetime.now(timezone.utc).isoformat()
        payload = {
            "stars": raw.get("stars"),
            "forks": raw.get("forks"),
            "open_issues": raw.get("open_issues"),
            "language": raw.get("language"),
            "topics": raw.get("topics") or [],
            "description": raw.get("description"),
            "source_url": raw.get("html_url"),
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=datetime.fromisoformat(observed_at.replace("Z", "+00:00")) if isinstance(observed_at, str) else observed_at,
            payload=payload,
        )