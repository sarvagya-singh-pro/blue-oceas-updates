#!/usr/bin/env python3
"""
Sample data generator for Blue Ocean data pipeline.
Generates realistic mock data for 3 sources (google-trends, news-rss, github)
to validate the pipeline end-to-end before scaling to all 8 sources.
"""

import json
import os
import random
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "sample-data", "output")

# ── Seed for reproducibility ────────────────────────────────────────────────
random.seed(42)

# ── Shared entities ─────────────────────────────────────────────────────────
COMPANIES = [
    {"name": "Nautilus Analytics", "domain": "nautilus.ai"},
    {"name": "Vertex AI Systems", "domain": "vertexai.io"},
    {"name": "Quantum Labs", "domain": "quantumlabs.com"},
    {"name": "Nebula AI", "domain": "nebula.ai"},
    {"name": "DataCortex", "domain": "datacortex.io"},
    {"name": "Synthwave ML", "domain": "synthwave-ml.com"},
]

TECHNOLOGIES = [
    "langchain", "vector-database", "llm-fine-tuning", "rag",
    "gpu-orchestration", "ml-observability", "ai-agents",
    "edge-ml", "federated-learning", "synthetic-data",
]

MARKET_KEYWORDS = [
    "AI Infrastructure", "Fintech Analytics", "EU Compliance Tooling",
    "Legacy BI Platforms", "Edge Computing", "Quantum ML",
    "Responsible AI", "MLOps", "Data Mesh", "Real-time Analytics",
]


def generate_google_trends_data(hours_back: int = 24) -> list[dict]:
    """Generate mock Google Trends data."""
    records = []
    base_time = datetime.utcnow() - timedelta(hours=hours_back)

    for hour_offset in range(0, hours_back, 1):
        ts = base_time + timedelta(hours=hour_offset)
        for keyword in MARKET_KEYWORDS:
            if random.random() < 0.3:  # 30% chance of having data per hour
                records.append({
                    "keyword": keyword,
                    "date": ts.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "payload": json.dumps({
                        "search_volume": random.randint(100, 10000),
                        "trend_direction": random.choice(["up", "down", "stable"]),
                        "percent_change": round(random.uniform(-50, 80), 1),
                        "region": random.choice(["US", "EU", "APAC", "Global"]),
                    }),
                })
    return records


def generate_news_rss_data(hours_back: int = 24) -> list[dict]:
    """Generate mock Google News RSS data."""
    records = []
    base_time = datetime.utcnow() - timedelta(hours=hours_back)

    headlines = [
        "raises ${amount} in {round} funding round",
        "launches new {product} platform",
        "announces partnership with {partner}",
        "hires {count} new engineers from {source}",
        "opens new office in {location}",
        "reports {growth}% revenue growth in Q{quarter}",
        "acquires {target} for ${amount}",
        "releases open-source {tool} framework",
        "achieves {milestone} milestone",
        "appoints new {role} from {previous_company}",
    ]

    for hour_offset in range(0, hours_back, 2):  # Every 2 hours
        ts = base_time + timedelta(hours=hour_offset)
        for company in COMPANIES:
            if random.random() < 0.15:  # 15% chance per company per 2h window
                headline = random.choice(headlines).format(
                    amount=f"${random.randint(1, 500)}M",
                    round=random.choice(["Seed", "Series A", "Series B", "Series C"]),
                    product=random.choice(["AI", "analytics", "ML", "cloud", "edge"]),
                    partner=random.choice([c["name"] for c in COMPANIES if c != company]),
                    count=random.randint(5, 50),
                    source=random.choice(["Google", "Meta", "Microsoft", "Amazon"]),
                    location=random.choice(["SF", "NYC", "London", "Berlin", "Tokyo"]),
                    growth=random.randint(10, 200),
                    quarter=random.randint(1, 4),
                    target=random.choice([c["name"] for c in COMPANIES if c != company]),
                    tool=random.choice(["ML", "data", "analytics", "inference"]),
                    milestone=random.choice(["1M users", "100PB data", "$10M ARR"]),
                    role=random.choice(["CTO", "CPO", "VP Engineering", "CEO"]),
                    previous_company=random.choice(["Google", "Meta", "Apple", "Microsoft"]),
                )
                records.append({
                    "company_name": company["name"],
                    "published_at": ts.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "payload": json.dumps({
                        "headline": headline,
                        "source_url": f"https://news.example.com/{company['domain']}/{ts.strftime('%Y%m%d%H%M%S')}",
                        "source_name": random.choice(["TechCrunch", "VentureBeat", "Reuters", "Bloomberg"]),
                        "sentiment": round(random.uniform(-1, 1), 2),
                    }),
                })
    return records


def generate_github_data(hours_back: int = 24) -> list[dict]:
    """Generate mock GitHub activity data."""
    records = []
    base_time = datetime.utcnow() - timedelta(hours=hours_back)

    repos = [
        f"{tech}/{random.choice(['toolkit', 'framework', 'library', 'cli', 'sdk'])}"
        for tech in TECHNOLOGIES
    ]

    for hour_offset in range(0, hours_back, 1):
        ts = base_time + timedelta(hours=hour_offset)
        for repo in repos:
            if random.random() < 0.1:  # 10% chance per repo per hour
                records.append({
                    "repo_name": repo,
                    "updated_at": ts.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "payload": json.dumps({
                        "stars_added": random.randint(0, 500),
                        "forks_added": random.randint(0, 50),
                        "open_issues": random.randint(0, 100),
                        "commits_last_24h": random.randint(0, 200),
                        "contributors_active": random.randint(1, 50),
                        "primary_language": random.choice([
                            "Python", "TypeScript", "Rust", "Go", "Jupyter Notebook"
                        ]),
                    }),
                })
    return records


def write_partitioned_output(source: str, records: list[dict]):
    """Write records partitioned by dt=YYYY-MM-DD."""
    by_date: dict[str, list[dict]] = {}
    date_field_map = {
        "google-trends": "date",
        "news-rss": "published_at",
        "github": "updated_at",
    }
    date_field = date_field_map[source]

    for rec in records:
        raw_date = rec.get(date_field)
        if isinstance(raw_date, str) and len(raw_date) >= 10 and raw_date[4] == "-" and raw_date[7] == "-":
            dt = raw_date[:10]
        else:
            dt = datetime.utcnow().strftime("%Y-%m-%d")
        by_date.setdefault(dt, []).append(rec)

    for dt, recs in by_date.items():
        dir_path = os.path.join(OUTPUT_DIR, source, f"dt={dt}")
        os.makedirs(dir_path, exist_ok=True)
        filepath = os.path.join(dir_path, f"{source}_{dt.replace('-', '')}_sample.json")
        with open(filepath, "w") as f:
            json.dump(recs, f, indent=2)
        print(f"  Wrote {len(recs)} records to {filepath}")


def generate_invalid_records() -> dict[str, list[dict]]:
    """Intentionally invalid records to exercise dead-letter validation."""
    return {
        "google-trends": [
            {"keyword": "", "date": "2026-07-19T10:00:00Z", "payload": "{}"},
            {"keyword": "Broken Trend", "date": "not-a-date", "payload": "{}"},
        ],
        "news-rss": [
            {"company_name": "", "published_at": "2026-07-19T10:00:00Z", "payload": "{}"},
            {"published_at": "2026-07-19T11:00:00Z", "payload": "{}"},
        ],
        "github": [
            {"repo_name": "", "updated_at": "2026-07-19T10:00:00Z", "payload": "{}"},
            {"repo_name": "missing-timestamp/repo", "payload": "{}"},
        ],
    }


def generate_duplicate_records() -> dict[str, list[dict]]:
    """Duplicate keys to validate hash-based dedup."""
    duplicate_ts = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "google-trends": [
            {
                "keyword": "AI Infrastructure",
                "date": duplicate_ts,
                "payload": json.dumps({"search_volume": 100, "trend_direction": "up"}),
            },
            {
                "keyword": "AI Infrastructure",
                "date": duplicate_ts,
                "payload": json.dumps({"search_volume": 999, "trend_direction": "up"}),
            },
        ],
        "news-rss": [],
        "github": [],
    }


def main():
    print("Generating sample data for pipeline validation...")
    print(f"Output directory: {OUTPUT_DIR}")

    invalid = generate_invalid_records()
    duplicates = generate_duplicate_records()

    print("\n1. Google Trends data...")
    trends = generate_google_trends_data(hours_back=24)
    trends.extend(invalid["google-trends"])
    trends.extend(duplicates["google-trends"])
    write_partitioned_output("google-trends", trends)
    print(f"   Total records: {len(trends)}")

    print("\n2. News RSS data...")
    news = generate_news_rss_data(hours_back=24)
    news.extend(invalid["news-rss"])
    write_partitioned_output("news-rss", news)
    print(f"   Total records: {len(news)}")

    print("\n3. GitHub data...")
    github = generate_github_data(hours_back=24)
    github.extend(invalid["github"])
    write_partitioned_output("github", github)
    print(f"   Total records: {len(github)}")

    print("\n✅ Sample data generation complete!")
    print(f"\nTo upload to GCS:")
    print(f"  gsutil -m cp -r {OUTPUT_DIR}/* gs://${{PROJECT_ID}}-raw-data/")


if __name__ == "__main__":
    main()