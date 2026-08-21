-- RenameIndex
DROP INDEX "Url_shortCode_key";

-- AlterTable
ALTER TABLE "Url" RENAME COLUMN "shortCode" TO "short_code";

-- CreateIndex
CREATE UNIQUE INDEX "Url_short_code_key" ON "Url"("short_code");
