-- AlterTable
ALTER TABLE "workspaces" ADD COLUMN     "companyId" TEXT;

-- AlterTable
ALTER TABLE "competitors" ADD COLUMN     "companyId" TEXT;

-- AlterTable
ALTER TABLE "watchlists" ADD COLUMN     "companyId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "workspaces_companyId_key" ON "workspaces"("companyId");

-- CreateIndex
CREATE INDEX "workspaces_companyId_idx" ON "workspaces"("companyId");

-- CreateIndex
CREATE INDEX "competitors_companyId_idx" ON "competitors"("companyId");

-- CreateIndex
CREATE INDEX "watchlists_companyId_idx" ON "watchlists"("companyId");