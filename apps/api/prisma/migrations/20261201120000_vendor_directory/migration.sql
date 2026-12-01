CREATE TABLE "Vendor" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "normalizedName" TEXT NOT NULL,
  "contactName" TEXT,
  "email" TEXT,
  "phone" TEXT,
  "address" TEXT,
  "notes" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Vendor_normalizedName_key" ON "Vendor"("normalizedName");
CREATE INDEX "Vendor_active_name_idx" ON "Vendor"("active", "name");

INSERT INTO "Vendor" ("id", "name", "normalizedName", "createdAt", "updatedAt")
SELECT
  'vendor_' || md5(lower(btrim("vendor"))),
  min(btrim("vendor")),
  lower(btrim("vendor")),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "Expense"
WHERE "vendor" IS NOT NULL AND btrim("vendor") <> ''
GROUP BY lower(btrim("vendor"));

ALTER TABLE "Expense" ADD COLUMN "vendorId" TEXT;

UPDATE "Expense" AS e
SET "vendorId" = v."id"
FROM "Vendor" AS v
WHERE e."vendor" IS NOT NULL
  AND lower(btrim(e."vendor")) = v."normalizedName";

ALTER TABLE "Expense" DROP COLUMN "vendor";

ALTER TABLE "Expense"
ADD CONSTRAINT "Expense_vendorId_fkey"
FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Expense_vendorId_spentAt_idx" ON "Expense"("vendorId", "spentAt");
