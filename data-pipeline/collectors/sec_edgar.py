"""
SEC EDGAR collector.
"""

from __future__ import annotations

import logging
import os
import time
from datetime import datetime, timezone
from typing import Any

import requests

from .base import BaseCollector, CollectionResult

logger = logging.getLogger(__name__)

EDGAR_COMPANY_URL = "https://www.sec.gov/cgi-bin/browse-edgar"
EDGAR_SUBMISSIONS_URL = "https://data.sec.gov/submissions"


class SECEdgarCollector(BaseCollector):
    source_name = "sec-edgar"
    entity_type = "company"
    signal_type = "sec_filing"

    def rate_limit_per_minute(self) -> int:
        # SEC requests no more than 10 requests per second; keep it conservative
        return 10

    def _headers(self) -> dict[str, str]:
        user_agent = os.environ.get(
            "SEC_EDGAR_USER_AGENT",
            "BlueOcean/1.0 contact@example.com",
        )
        return {"User-Agent": user_agent, "Accept": "application/json"}

    def _recent_filings(self, cik: str) -> list[dict[str, Any]]:
        url = f"{EDGAR_SUBMISSIONS_URL}/CIK{cik.zfill(10)}.json"
        self.rate_limiter.wait()
        resp = requests.get(url, headers=self._headers(), timeout=20)
        if resp.status_code != 200:
            raise RuntimeError(f"SEC EDGAR error for CIK {cik}: {resp.status_code} {resp.text[:200]}")
        data = resp.json()
        filings = data.get("filings", {}).get("recent", {})
        keys = filings.get("form", [])
        dates = filings.get("filingDate", [])
        accessions = filings.get("accessionNumber", [])
        descriptions = filings.get("primaryDocument", [])
        urls = []
        for i in range(min(20, len(keys))):
            urls.append({
                "form": keys[i] if i < len(keys) else None,
                "filing_date": dates[i] if i < len(dates) else None,
                "accession_number": accessions[i] if i < len(accessions) else None,
                "primary_document": descriptions[i] if i < len(descriptions) else None,
            })
        return urls

    def _resolve_ciks(self) -> list[str]:
        # Use a short static sample + any env-discovered CIKs
        ciks = ["0000320193", "0000789019", "0001652044"]  # Example large filers
        extra = os.environ.get("SEC_EDGAR_CIKS", "")
        if extra:
            ciks.extend([c.strip() for c in extra.split(",") if c.strip()])
        return ciks

    def fetch(self, target_date: datetime | None = None) -> list[dict[str, Any]]:
        ciks = self._resolve_ciks()
        raw_records: list[dict[str, Any]] = []
        for cik in ciks:
            try:
                filings = self._recent_filings(cik)
            except Exception as exc:  # noqa: BLE001
                logger.warning("Failed to fetch filings for CIK %s: %s", cik, exc)
                continue
            for f in filings:
                raw_records.append({
                    "company_cik": cik,
                    "filing_date": f.get("filing_date"),
                    "form_type": f.get("form"),
                    "accession_number": f.get("accession_number"),
                    "primary_document": f.get("primary_document"),
                })
        return raw_records

    def normalize(self, raw: dict[str, Any]) -> dict[str, Any]:
        cik = raw.get("company_cik", "unknown")
        entity_id = f"CIK{cik.lstrip('0').zfill(10)}"
        filing_date = raw.get("filing_date") or datetime.now(timezone.utc).strftime("%Y-%m-%d")
        observed_at = datetime.strptime(filing_date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
        payload = {
            "form_type": raw.get("form_type"),
            "accession_number": raw.get("accession_number"),
            "primary_document": raw.get("primary_document"),
            "source_url": f"https://www.sec.gov/Archives/edgar/data/{cik.lstrip('0')}/{raw.get('accession_number', '').replace('-', '')}/{raw.get('primary_document', '')}",
        }
        return self._make_common_record(
            entity_id=entity_id,
            observed_at=observed_at,
            payload=payload,
        )