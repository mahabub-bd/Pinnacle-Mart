-- Link invoice line items to catalog items for the catalog ledger.
ALTER TABLE "InvoiceItem" ADD COLUMN     "catalogItemId" TEXT;

-- CreateIndex
CREATE INDEX "InvoiceItem_catalogItemId_idx" ON "InvoiceItem"("catalogItemId");

