ALTER TABLE "SiteSetting"
    ADD COLUMN "usdToBdtRate" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "SiteSetting"
    ADD CONSTRAINT "SiteSetting_usdToBdtRate_check" CHECK ("usdToBdtRate" >= 0);
