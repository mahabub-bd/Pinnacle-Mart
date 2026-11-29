-- Product/service catalog with sale and purchase prices.
CREATE TYPE "CatalogKind" AS ENUM ('SERVICE', 'PRODUCT');

-- CreateTable
CREATE TABLE "CatalogItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "CatalogKind" NOT NULL DEFAULT 'SERVICE',
    "category" TEXT,
    "unit" TEXT,
    "salePriceMinor" INTEGER NOT NULL,
    "purchasePriceMinor" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CatalogItem_kind_active_idx" ON "CatalogItem"("kind", "active");

