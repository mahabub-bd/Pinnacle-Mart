CREATE TYPE "AccountType" AS ENUM ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE');
CREATE TYPE "JournalSourceType" AS ENUM ('INVOICE', 'PAYMENT', 'EXPENSE');

CREATE TABLE "ChartAccount" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AccountType" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "isPaymentAccount" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ChartAccount_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "JournalEntry" (
    "id" TEXT NOT NULL,
    "sourceType" "JournalSourceType" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "entryDate" TIMESTAMP(3) NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JournalEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "JournalLine" (
    "id" TEXT NOT NULL,
    "journalEntryId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "debitMinor" INTEGER NOT NULL DEFAULT 0,
    "creditMinor" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "JournalLine_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "JournalLine_amounts_check" CHECK (
        "debitMinor" >= 0 AND "creditMinor" >= 0 AND NOT ("debitMinor" > 0 AND "creditMinor" > 0)
    )
);

CREATE UNIQUE INDEX "ChartAccount_code_key" ON "ChartAccount"("code");
CREATE INDEX "ChartAccount_type_active_idx" ON "ChartAccount"("type", "active");
CREATE INDEX "ChartAccount_payment_active_idx" ON "ChartAccount"("isPaymentAccount", "active");
CREATE UNIQUE INDEX "JournalEntry_sourceType_sourceId_key" ON "JournalEntry"("sourceType", "sourceId");
CREATE INDEX "JournalEntry_entryDate_idx" ON "JournalEntry"("entryDate");
CREATE INDEX "JournalLine_journalEntryId_idx" ON "JournalLine"("journalEntryId");
CREATE INDEX "JournalLine_accountId_idx" ON "JournalLine"("accountId");

ALTER TABLE "JournalLine"
    ADD CONSTRAINT "JournalLine_journalEntryId_fkey"
    FOREIGN KEY ("journalEntryId") REFERENCES "JournalEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "JournalLine"
    ADD CONSTRAINT "JournalLine_accountId_fkey"
    FOREIGN KEY ("accountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "ChartAccount" ("id", "code", "name", "type", "active", "isSystem", "isPaymentAccount", "updatedAt") VALUES
    ('account_1000', '1000', 'Cash on Hand', 'ASSET', true, true, true, CURRENT_TIMESTAMP),
    ('account_1010', '1010', 'Bank Account', 'ASSET', true, true, true, CURRENT_TIMESTAMP),
    ('account_1020', '1020', 'Card Clearing', 'ASSET', true, true, true, CURRENT_TIMESTAMP),
    ('account_1030', '1030', 'Mobile Wallet', 'ASSET', true, true, true, CURRENT_TIMESTAMP),
    ('account_1040', '1040', 'Other Payment Clearing', 'ASSET', true, true, true, CURRENT_TIMESTAMP),
    ('account_1100', '1100', 'Accounts Receivable', 'ASSET', true, true, false, CURRENT_TIMESTAMP),
    ('account_2200', '2200', 'VAT Payable', 'LIABILITY', true, true, false, CURRENT_TIMESTAMP),
    ('account_3000', '3000', 'Owner Equity', 'EQUITY', true, true, false, CURRENT_TIMESTAMP),
    ('account_4000', '4000', 'Sales Revenue', 'REVENUE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5000', '5000', 'Salary Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5010', '5010', 'Software Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5020', '5020', 'Marketing Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5030', '5030', 'Infrastructure Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5040', '5040', 'Office Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5050', '5050', 'Travel Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP),
    ('account_5060', '5060', 'Other Expense', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP);

ALTER TABLE "Expense" ADD COLUMN "paymentAccountId" TEXT;
UPDATE "Expense" SET "paymentAccountId" = 'account_1010';
ALTER TABLE "Expense" ALTER COLUMN "paymentAccountId" SET NOT NULL;
ALTER TABLE "Expense" ALTER COLUMN "paymentAccountId" SET DEFAULT 'account_1010';
ALTER TABLE "Expense"
    ADD CONSTRAINT "Expense_paymentAccountId_fkey"
    FOREIGN KEY ("paymentAccountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Expense_paymentAccountId_idx" ON "Expense"("paymentAccountId");

WITH invoice_amounts AS (
    SELECT
        i."id",
        i."number",
        i."issueDate",
        i."status",
        i."taxRate",
        i."discountMinor",
        COALESCE(SUM(ii."quantity"::BIGINT * ii."unitPriceMinor"::BIGINT), 0) AS subtotal
    FROM "Invoice" i
    LEFT JOIN "InvoiceItem" ii ON ii."invoiceId" = i."id"
    GROUP BY i."id"
), invoice_totals AS (
    SELECT
        "id",
        "number",
        "issueDate",
        GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) AS taxable,
        ROUND(
            GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) * "taxRate"::NUMERIC / 100
        )::BIGINT AS tax
    FROM invoice_amounts
    WHERE "status" IN ('SENT', 'PARTIALLY_PAID', 'PAID')
)
INSERT INTO "JournalEntry" ("id", "sourceType", "sourceId", "entryDate", "description")
SELECT
    'journal_invoice_' || "id",
    'INVOICE',
    "id",
    "issueDate",
    'Invoice ' || "number"
FROM invoice_totals
WHERE taxable + tax > 0;

WITH invoice_amounts AS (
    SELECT
        i."id",
        i."number",
        i."taxRate",
        i."discountMinor",
        COALESCE(SUM(ii."quantity"::BIGINT * ii."unitPriceMinor"::BIGINT), 0) AS subtotal
    FROM "Invoice" i
    LEFT JOIN "InvoiceItem" ii ON ii."invoiceId" = i."id"
    WHERE i."status" IN ('SENT', 'PARTIALLY_PAID', 'PAID')
    GROUP BY i."id"
), invoice_totals AS (
    SELECT
        "id",
        GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) AS taxable,
        ROUND(
            GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) * "taxRate"::NUMERIC / 100
        )::BIGINT AS tax
    FROM invoice_amounts
)
INSERT INTO "JournalLine" ("id", "journalEntryId", "accountId", "debitMinor", "creditMinor")
SELECT 'journal_invoice_' || "id" || '_ar', 'journal_invoice_' || "id", 'account_1100', (taxable + tax)::INTEGER, 0
FROM invoice_totals
WHERE taxable + tax > 0
UNION ALL
SELECT 'journal_invoice_' || "id" || '_revenue', 'journal_invoice_' || "id", 'account_4000', 0, taxable::INTEGER
FROM invoice_totals
WHERE taxable > 0
UNION ALL
SELECT 'journal_invoice_' || "id" || '_vat', 'journal_invoice_' || "id", 'account_2200', 0, tax::INTEGER
FROM invoice_totals
WHERE tax > 0;

INSERT INTO "JournalEntry" ("id", "sourceType", "sourceId", "entryDate", "description")
SELECT
    'journal_payment_' || p."id",
    'PAYMENT',
    p."id",
    p."paidAt",
    'Payment for invoice ' || i."number"
FROM "Payment" p
JOIN "Invoice" i ON i."id" = p."invoiceId";

INSERT INTO "JournalLine" ("id", "journalEntryId", "accountId", "debitMinor", "creditMinor")
SELECT
    'journal_payment_' || p."id" || '_cash',
    'journal_payment_' || p."id",
    CASE p."method"
        WHEN 'CASH' THEN 'account_1000'
        WHEN 'CARD' THEN 'account_1020'
        WHEN 'MOBILE_WALLET' THEN 'account_1030'
        WHEN 'OTHER' THEN 'account_1040'
        ELSE 'account_1010'
    END,
    p."amountMinor",
    0
FROM "Payment" p
UNION ALL
SELECT
    'journal_payment_' || p."id" || '_ar',
    'journal_payment_' || p."id",
    'account_1100',
    0,
    p."amountMinor"
FROM "Payment" p;

INSERT INTO "JournalEntry" ("id", "sourceType", "sourceId", "entryDate", "description")
SELECT
    'journal_expense_' || e."id",
    'EXPENSE',
    e."id",
    e."spentAt",
    e."description"
FROM "Expense" e;

INSERT INTO "JournalLine" ("id", "journalEntryId", "accountId", "debitMinor", "creditMinor")
SELECT
    'journal_expense_' || e."id" || '_expense',
    'journal_expense_' || e."id",
    CASE e."category"
        WHEN 'SALARY' THEN 'account_5000'
        WHEN 'SOFTWARE' THEN 'account_5010'
        WHEN 'MARKETING' THEN 'account_5020'
        WHEN 'INFRASTRUCTURE' THEN 'account_5030'
        WHEN 'OFFICE' THEN 'account_5040'
        WHEN 'TRAVEL' THEN 'account_5050'
        ELSE 'account_5060'
    END,
    e."amountMinor",
    0
FROM "Expense" e
UNION ALL
SELECT
    'journal_expense_' || e."id" || '_payment',
    'journal_expense_' || e."id",
    e."paymentAccountId",
    0,
    e."amountMinor"
FROM "Expense" e;
