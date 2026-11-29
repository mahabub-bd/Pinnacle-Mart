ALTER TABLE "Invoice" ADD COLUMN "revenueAccountId" TEXT;
UPDATE "Invoice" SET "revenueAccountId" = 'account_4000';
ALTER TABLE "Invoice" ALTER COLUMN "revenueAccountId" SET NOT NULL;
ALTER TABLE "Invoice" ALTER COLUMN "revenueAccountId" SET DEFAULT 'account_4000';
ALTER TABLE "Invoice"
    ADD CONSTRAINT "Invoice_revenueAccountId_fkey"
    FOREIGN KEY ("revenueAccountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Invoice_revenueAccountId_idx" ON "Invoice"("revenueAccountId");

ALTER TABLE "Payment" ADD COLUMN "paymentAccountId" TEXT;
UPDATE "Payment"
SET "paymentAccountId" = CASE "method"
    WHEN 'CASH' THEN 'account_1000'
    WHEN 'CARD' THEN 'account_1020'
    WHEN 'MOBILE_WALLET' THEN 'account_1030'
    WHEN 'OTHER' THEN 'account_1040'
    ELSE 'account_1010'
END;
ALTER TABLE "Payment" ALTER COLUMN "paymentAccountId" SET NOT NULL;
ALTER TABLE "Payment" ALTER COLUMN "paymentAccountId" SET DEFAULT 'account_1010';
ALTER TABLE "Payment"
    ADD CONSTRAINT "Payment_paymentAccountId_fkey"
    FOREIGN KEY ("paymentAccountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Payment_paymentAccountId_idx" ON "Payment"("paymentAccountId");

ALTER TABLE "Expense" ADD COLUMN "expenseAccountId" TEXT;
UPDATE "Expense"
SET "expenseAccountId" = CASE "category"
    WHEN 'SALARY' THEN 'account_5000'
    WHEN 'SOFTWARE' THEN 'account_5010'
    WHEN 'MARKETING' THEN 'account_5020'
    WHEN 'INFRASTRUCTURE' THEN 'account_5030'
    WHEN 'OFFICE' THEN 'account_5040'
    WHEN 'TRAVEL' THEN 'account_5050'
    ELSE 'account_5060'
END;
ALTER TABLE "Expense" ALTER COLUMN "expenseAccountId" SET NOT NULL;
ALTER TABLE "Expense" ALTER COLUMN "expenseAccountId" SET DEFAULT 'account_5060';
ALTER TABLE "Expense"
    ADD CONSTRAINT "Expense_expenseAccountId_fkey"
    FOREIGN KEY ("expenseAccountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Expense_expenseAccountId_idx" ON "Expense"("expenseAccountId");
