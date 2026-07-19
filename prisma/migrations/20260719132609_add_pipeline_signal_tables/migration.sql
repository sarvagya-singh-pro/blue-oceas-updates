-- CreateTable
CREATE TABLE "trend_signals" (
    "id" TEXT NOT NULL,
    "trendId" TEXT,
    "keyword" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "searchVolume" INTEGER,
    "momentum" TEXT,
    "relatedQueries" JSONB,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trend_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "market_signals" (
    "id" TEXT NOT NULL,
    "signalId" TEXT,
    "source" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "signalType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "sentiment" DOUBLE PRECISION,
    "relevanceScore" DOUBLE PRECISION,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "market_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funding_events" (
    "id" TEXT NOT NULL,
    "eventId" TEXT,
    "companyName" TEXT NOT NULL,
    "roundType" TEXT,
    "amountUsd" DOUBLE PRECISION,
    "investors" JSONB,
    "announcedAt" TIMESTAMP(3) NOT NULL,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "funding_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trend_signals_trendId_key" ON "trend_signals"("trendId");

-- CreateIndex
CREATE INDEX "trend_signals_source_observedAt_idx" ON "trend_signals"("source", "observedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "market_signals_signalId_key" ON "market_signals"("signalId");

-- CreateIndex
CREATE INDEX "market_signals_source_entityType_observedAt_idx" ON "market_signals"("source", "entityType", "observedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "funding_events_eventId_key" ON "funding_events"("eventId");

-- CreateIndex
CREATE INDEX "funding_events_source_announcedAt_idx" ON "funding_events"("source", "announcedAt" DESC);
