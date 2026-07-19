"""
Blue Ocean Data Pipeline - External Source Collectors
=====================================================

Collectors fetch data from external APIs and write normalized JSON to GCS.
Each collector is isolated: failures are logged to pipeline_runs but never
block other sources.

Common schema written to GCS:
  gs://{PROJECT_ID}-raw-data/{source}/dt=YYYY-MM-DD/*.json

Each JSON record:
  {
    "source": "github",
    "entity_type": "technology",
    "entity_id": "owner/repo",
    "signal_type": "repo_activity",
    "payload": { ... source-specific metadata ... },
    "observed_at": "2026-07-19T12:00:00Z",
    "ingested_at": "2026-07-19T12:00:00Z"
  }
"""

from .base import BaseCollector, CollectionResult, RateLimiter

try:
    from .github import GitHubCollector
    from .sec_edgar import SECEdgarCollector
    from .google_news_rss import GoogleNewsRSSCollector
    from .gdelt import GDELTCollector
    from .google_trends import GoogleTrendsCollector
    from .product_hunt import ProductHuntCollector
    from .reddit import RedditCollector
    from .generic_rss import GenericRSSCollector
    from .patents import PatentsCollector
except ImportError:
    pass

__all__ = [
    "BaseCollector",
    "CollectionResult",
    "RateLimiter",
    "GitHubCollector",
    "SECEdgarCollector",
    "GoogleNewsRSSCollector",
    "GDELTCollector",
    "GoogleTrendsCollector",
    "ProductHuntCollector",
    "RedditCollector",
    "GenericRSSCollector",
    "PatentsCollector",
]