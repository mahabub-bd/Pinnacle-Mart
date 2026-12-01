import { Injectable, NotFoundException } from '@nestjs/common';
import { InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { paginateArray } from '../../common/pagination';
import { computeTotals } from './invoice-calculations';

export interface LedgerEntry {
  date: string;
  kind: 'INCOME' | 'EXPENSE';
  reference: string;
  description: string;
  /** Money in, minor units. */
  debitMinor: number;
  /** Money out, minor units. */
  creditMinor: number;
  balanceMinor: number;
}

export interface AccountLedger {
  entries: LedgerEntry[];
  totalInMinor: number;
  totalOutMinor: number;
  closingBalanceMinor: number;
  pagination?: { total: number; page: number; limit: number; pageCount: number };
}

export interface ClientLedgerRow {
  clientName: string;
  invoicedMinor: number;
  collectedMinor: number;
  outstandingMinor: number;
  invoiceCount: number;
  lastActivity: string | null;
}

export interface ExpenseLedgerRow {
  date: string;
  category: string;
  description: string;
  vendor: string | null;
  amountMinor: number;
  runningTotalMinor: number;
}

export interface CatalogLedgerRow {
  catalogItemId: string | null;
  name: string;
  kind: string;
  quantitySold: number;
  revenueMinor: number;
  purchaseCostMinor: number;
  marginMinor: number;
  invoiceCount: number;
}

const range = (from?: string, to?: string) => ({
  gte: from ? new Date(`${from}T00:00:00Z`) : undefined,
  lte: to ? new Date(`${to}T23:59:59Z`) : undefined,
});

@Injectable()
export class LedgerService {
  constructor(private readonly prisma: PrismaService) {}

  /** Money in (payments) and money out (expenses) in one register. */
  async accountLedger(from?: string, to?: string, page?: string): Promise<AccountLedger> {
    const [payments, expenses] = await Promise.all([
      this.prisma.payment.findMany({
        where: { paidAt: range(from, to) },
        orderBy: { paidAt: 'asc' },
        include: { invoice: { select: { number: true, clientName: true } } },
      }),
      this.prisma.expense.findMany({
        where: { spentAt: range(from, to) },
        orderBy: { spentAt: 'asc' },
        include: { vendor: { select: { name: true } } },
      }),
    ]);

    const merged: LedgerEntry[] = [
      ...payments.map((p) => ({
        date: p.paidAt.toISOString(),
        kind: 'INCOME' as const,
        reference: p.invoice.number,
        description: `Payment received — ${p.invoice.clientName}`,
        debitMinor: p.amountMinor,
        creditMinor: 0,
        balanceMinor: 0,
      })),
      ...expenses.map((e) => ({
        date: e.spentAt.toISOString(),
        kind: 'EXPENSE' as const,
        reference: e.category,
        description: e.vendor ? `${e.description} (${e.vendor.name})` : e.description,
        debitMinor: 0,
        creditMinor: e.amountMinor,
        balanceMinor: 0,
      })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    let running = 0;
    for (const entry of merged) {
      running += entry.debitMinor - entry.creditMinor;
      entry.balanceMinor = running;
    }

    const paginated = paginateArray(merged, page);
    const pagination = Array.isArray(paginated)
      ? undefined
      : {
          total: paginated.total,
          page: paginated.page,
          limit: paginated.limit,
          pageCount: paginated.pageCount,
        };
    const totalInMinor = merged.reduce((sum, e) => sum + e.debitMinor, 0);
    const totalOutMinor = merged.reduce((sum, e) => sum + e.creditMinor, 0);
    return {
      entries: Array.isArray(paginated) ? paginated : paginated.items,
      totalInMinor,
      totalOutMinor,
      closingBalanceMinor: running,
      ...(pagination ? { pagination } : {}),
    };
  }

  /** Per-client statement: invoiced vs collected vs still owed. */
  async clientLedger(page?: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { status: { not: InvoiceStatus.CANCELLED } },
      orderBy: { issueDate: 'asc' },
      select: {
        clientName: true,
        issueDate: true,
        taxRate: true,
        discountMinor: true,
        items: { select: { quantity: true, unitPriceMinor: true } },
        payments: { select: { amountMinor: true, paidAt: true } },
      },
    });

    const byClient = new Map<string, ClientLedgerRow>();
    for (const invoice of invoices) {
      const { total } = computeTotals(invoice, invoice.items);
      const paid = invoice.payments.reduce((sum, p) => sum + p.amountMinor, 0);
      const lastPayment = invoice.payments.reduce<Date | null>(
        (latest, p) => (!latest || p.paidAt > latest ? p.paidAt : latest),
        null,
      );
      const lastActivity = lastPayment && lastPayment > invoice.issueDate ? lastPayment : invoice.issueDate;

      const row = byClient.get(invoice.clientName) ?? {
        clientName: invoice.clientName,
        invoicedMinor: 0,
        collectedMinor: 0,
        outstandingMinor: 0,
        invoiceCount: 0,
        lastActivity: null as string | null,
      };
      row.invoicedMinor += total;
      row.collectedMinor += paid;
      row.outstandingMinor += Math.max(total - paid, 0);
      row.invoiceCount += 1;
      if (!row.lastActivity || lastActivity > new Date(row.lastActivity)) {
        row.lastActivity = lastActivity.toISOString();
      }
      byClient.set(invoice.clientName, row);
    }

    const rows = [...byClient.values()].sort((a, b) => b.outstandingMinor - a.outstandingMinor);
    return paginateArray(rows, page);
  }

  /** Chronological expense register with a running total. */
  async expenseLedger(from?: string, to?: string, page?: string) {
    const expenses = await this.prisma.expense.findMany({
      where: { spentAt: range(from, to) },
      orderBy: { spentAt: 'asc' },
      include: { vendor: { select: { name: true } } },
    });

    let running = 0;
    const rows = expenses.map((e) => {
      running += e.amountMinor;
      return {
        date: e.spentAt.toISOString(),
        category: e.category,
        description: e.vendor ? `${e.description} (${e.vendor.name})` : e.description,
        vendor: e.vendor?.name ?? null,
        amountMinor: e.amountMinor,
        runningTotalMinor: running,
      };
    });
    const paginated = paginateArray(rows, page);
    const pagination = Array.isArray(paginated)
      ? undefined
      : {
          total: paginated.total,
          page: paginated.page,
          limit: paginated.limit,
          pageCount: paginated.pageCount,
        };
    return {
      rows: Array.isArray(paginated) ? paginated : paginated.items,
      totalMinor: running,
      ...(pagination ? { pagination } : {}),
    };
  }

  /** Chronological expense statement for one vendor. */
  async vendorLedger(vendorId: string, from?: string, to?: string, page?: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id: vendorId },
      select: { id: true, name: true, contactName: true, email: true, phone: true, active: true },
    });
    if (!vendor) throw new NotFoundException('That vendor no longer exists.');

    const expenses = await this.prisma.expense.findMany({
      where: { vendorId, spentAt: range(from, to) },
      orderBy: [{ spentAt: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        spentAt: true,
        category: true,
        description: true,
        amountMinor: true,
        currency: true,
        sourceAmountMinor: true,
        usdToBdtRate: true,
        paymentAccount: { select: { name: true } },
      },
    });

    let runningTotalMinor = 0;
    const rows = expenses.map((expense) => {
      runningTotalMinor += expense.amountMinor;
      return {
        id: expense.id,
        date: expense.spentAt.toISOString(),
        category: expense.category,
        description: expense.description,
        amountMinor: expense.amountMinor,
        currency: expense.currency,
        sourceAmountMinor: expense.sourceAmountMinor,
        usdToBdtRate: expense.usdToBdtRate,
        paymentAccount: expense.paymentAccount.name,
        runningTotalMinor,
      };
    });
    const paginated = paginateArray(rows, page);
    const pagination = Array.isArray(paginated)
      ? undefined
      : {
          total: paginated.total,
          page: paginated.page,
          limit: paginated.limit,
          pageCount: paginated.pageCount,
        };
    return {
      vendor,
      rows: Array.isArray(paginated) ? paginated : paginated.items,
      totalMinor: runningTotalMinor,
      ...(pagination ? { pagination } : {}),
    };
  }

  /** Item-wise sales: quantity, revenue, purchase cost and margin per catalog item. */
  async catalogLedger(page?: string) {
    const [items, catalog] = await Promise.all([
      this.prisma.invoiceItem.findMany({
        where: { invoice: { status: { not: InvoiceStatus.CANCELLED } } },
        select: {
          catalogItemId: true,
          description: true,
          quantity: true,
          unitPriceMinor: true,
          invoice: { select: { id: true } },
        },
      }),
      this.prisma.catalogItem.findMany(),
    ]);

    const catalogById = new Map(catalog.map((c) => [c.id, c]));
    const rows = new Map<string, CatalogLedgerRow>();

    for (const item of items) {
      const linked = item.catalogItemId ? catalogById.get(item.catalogItemId) : undefined;
      const key = linked?.id ?? `name:${item.description}`;
      const row = rows.get(key) ?? {
        catalogItemId: linked?.id ?? null,
        name: linked?.name ?? item.description,
        kind: linked?.kind ?? 'UNLINKED',
        quantitySold: 0,
        revenueMinor: 0,
        purchaseCostMinor: 0,
        marginMinor: 0,
        invoiceCount: 0,
      };
      row.quantitySold += item.quantity;
      row.revenueMinor += item.quantity * item.unitPriceMinor;
      if (linked) row.purchaseCostMinor += linked.purchasePriceMinor * item.quantity;
      row.invoiceCount += 1;
      rows.set(key, row);
    }

    for (const row of rows.values()) {
      row.marginMinor = row.revenueMinor - row.purchaseCostMinor;
    }
    return paginateArray([...rows.values()].sort((a, b) => b.revenueMinor - a.revenueMinor), page);
  }
}
