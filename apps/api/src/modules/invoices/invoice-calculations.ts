export function computeTotals(
  invoice: { taxRate: number; discountMinor: number },
  items: { quantity: number; unitPriceMinor: number }[],
) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPriceMinor, 0);
  const discount = Math.min(invoice.discountMinor, subtotal);
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * invoice.taxRate) / 100);
  return { subtotal, discount, tax, total: taxable + tax };
}
