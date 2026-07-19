-- CreateTable
CREATE TABLE "pipeline_runs" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "runTime" TIMESTAMP(3) NOT NULL,
    "recordsProcessed" INTEGER NOT NULL DEFAULT 0,
    "recordsRejected" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pipeline_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pipeline_runs_source_runTime_idx" ON "pipeline_runs"("source", "runTime" DESC);

-- CreateIndex
CREATE INDEX "pipeline_runs_runTime_idx" ON "pipeline_runs"("runTime" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "pipeline_runs_source_runTime_key" ON "pipeline_runs"("source", "runTime");
