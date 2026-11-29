ALTER TABLE "Expense"
    ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'BDT',
    ADD COLUMN "sourceAmountMinor" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "usdToBdtRate" DOUBLE PRECISION NOT NULL DEFAULT 0;

UPDATE "Expense" SET "sourceAmountMinor" = "amountMinor";

ALTER TABLE "Expense"
    ADD CONSTRAINT "Expense_currency_check" CHECK ("currency" IN ('BDT', 'USD')),
    ADD CONSTRAINT "Expense_usdToBdtRate_check" CHECK ("usdToBdtRate" >= 0);
