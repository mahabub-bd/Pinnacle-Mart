-- Record invoice discounts in their own contra-revenue chart account.
INSERT INTO "ChartAccount" ("id", "code", "name", "type", "active", "isSystem", "isPaymentAccount", "updatedAt")
VALUES ('account_4090', '4090', 'Sales Discounts', 'REVENUE', true, true, false, CURRENT_TIMESTAMP);

ALTER TABLE "Invoice" ADD COLUMN "discountAccountId" TEXT NOT NULL DEFAULT 'account_4090';
CREATE INDEX "Invoice_discountAccountId_idx" ON "Invoice"("discountAccountId");
ALTER TABLE "Invoice"
    ADD CONSTRAINT "Invoice_discountAccountId_fkey"
    FOREIGN KEY ("discountAccountId") REFERENCES "ChartAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Rebuild posted invoice entries so existing discounts move out of net sales
-- and into the new contra-revenue account.
DELETE FROM "JournalEntry" WHERE "sourceType" = 'INVOICE';

WITH invoice_amounts AS (
    SELECT
        i."id",
        i."number",
        i."issueDate",
        i."status",
        i."taxRate",
        i."discountMinor",
        i."revenueAccountId",
        i."discountAccountId",
        COALESCE(SUM(ii."quantity"::BIGINT * ii."unitPriceMinor"::BIGINT), 0) AS subtotal
    FROM "Invoice" i
    LEFT JOIN "InvoiceItem" ii ON ii."invoiceId" = i."id"
    WHERE i."status" IN ('SENT', 'PARTIALLY_PAID', 'PAID')
    GROUP BY i."id"
), invoice_totals AS (
    SELECT
        *,
        LEAST("discountMinor"::BIGINT, subtotal) AS discount,
        GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) AS taxable
    FROM invoice_amounts
), invoice_postings AS (
    SELECT
        *,
        ROUND(taxable * "taxRate"::NUMERIC / 100)::BIGINT AS tax
    FROM invoice_totals
)
INSERT INTO "JournalEntry" ("id", "sourceType", "sourceId", "entryDate", "description")
SELECT 'journal_invoice_' || "id", 'INVOICE', "id", "issueDate", 'Invoice ' || "number"
FROM invoice_postings
WHERE subtotal > 0 OR tax > 0;

WITH invoice_amounts AS (
    SELECT
        i."id",
        i."number",
        i."taxRate",
        i."discountMinor",
        i."revenueAccountId",
        i."discountAccountId",
        COALESCE(SUM(ii."quantity"::BIGINT * ii."unitPriceMinor"::BIGINT), 0) AS subtotal
    FROM "Invoice" i
    LEFT JOIN "InvoiceItem" ii ON ii."invoiceId" = i."id"
    WHERE i."status" IN ('SENT', 'PARTIALLY_PAID', 'PAID')
    GROUP BY i."id"
), invoice_totals AS (
    SELECT
        *,
        LEAST("discountMinor"::BIGINT, subtotal) AS discount,
        GREATEST(subtotal - LEAST("discountMinor"::BIGINT, subtotal), 0) AS taxable
    FROM invoice_amounts
), invoice_postings AS (
    SELECT
        *,
        ROUND(taxable * "taxRate"::NUMERIC / 100)::BIGINT AS tax
    FROM invoice_totals
)
INSERT INTO "JournalLine" ("id", "journalEntryId", "accountId", "debitMinor", "creditMinor")
SELECT 'journal_invoice_' || "id" || '_ar', 'journal_invoice_' || "id", 'account_1100', (taxable + tax)::INTEGER, 0
FROM invoice_postings
WHERE taxable + tax > 0
UNION ALL
SELECT 'journal_invoice_' || "id" || '_revenue', 'journal_invoice_' || "id", "revenueAccountId", 0, subtotal::INTEGER
FROM invoice_postings
WHERE subtotal > 0
UNION ALL
SELECT 'journal_invoice_' || "id" || '_discount', 'journal_invoice_' || "id", "discountAccountId", discount::INTEGER, 0
FROM invoice_postings
WHERE discount > 0
UNION ALL
SELECT 'journal_invoice_' || "id" || '_vat', 'journal_invoice_' || "id", 'account_2200', 0, tax::INTEGER
FROM invoice_postings
WHERE tax > 0;
