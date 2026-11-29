ALTER TYPE "ExpenseCategory" ADD VALUE IF NOT EXISTS 'PRODUCT_PURCHASE';

INSERT INTO "ChartAccount" ("id", "code", "name", "type", "active", "isSystem", "isPaymentAccount", "updatedAt")
VALUES ('account_5100', '5100', 'Cost of Goods Sold', 'EXPENSE', true, true, false, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
