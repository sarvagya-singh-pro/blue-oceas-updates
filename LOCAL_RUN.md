# Local Run Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL running locally (default expects `localhost:5433`)
- Redis (optional; only if you use background jobs/caching)

## 1. Clone and install

```bash
cd /Users/sarvagyasingh/Documents/blueocean-new
npm install
```

## 2. Start PostgreSQL locally

If you use Postgres.app or Homebrew:

```bash
# Example with brew services
brew services start postgresql@14
```

Make sure the database `blueocean` exists.

## 3. Configure environment

Use `.env.local` for local secrets. Key values expected:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set:
- `DATABASE_URL=postgresql://USER:PASSWORD@localhost:5433/blueocean`
- `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- Auth keys if needed: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, Firebase vars, etc.
- Pipeline keys if running collectors locally: `GITHUB_TOKEN`, `APILAYER_API_KEY`, `PRODUCT_HUNT_TOKEN`, `SEC_EDGAR_USER_AGENT`, `REDDIT_USER_AGENT`, `REDDIT_API_TOKEN`, `GENERIC_RSS_FEEDS`

## 4. Run database migrations

```bash
npx prisma migrate dev
npx prisma generate
```

## 5. Start the Next.js app

```bash
npm run dev
```

Open http://localhost:3000

## 6. Optional: run pipeline collectors locally

```bash
PYTHONPATH=data-pipeline python3 data-pipeline/validate_all_collectors.py
```

Note: the app’s API routes read from Postgres tables synced from BigQuery. To populate real data, either run the Cloud Run orchestrator or insert demo rows directly in Postgres.