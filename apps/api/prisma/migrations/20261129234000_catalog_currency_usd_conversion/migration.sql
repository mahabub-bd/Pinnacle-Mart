ALTER TABLE "CatalogItem"
    ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'BDT';
ALTER TABLE "CatalogItem"
    ADD CONSTRAINT "CatalogItem_currency_check" CHECK ("currency" IN ('BDT', 'USD'));

ALTER TABLE "Invoice"
    ADD COLUMN "usdToBdtRate" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "Invoice"
    ADD CONSTRAINT "Invoice_usdToBdtRate_check" CHECK ("usdToBdtRate" >= 0);
