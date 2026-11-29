import { Injectable } from '@nestjs/common';
import { AccountType, InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { computeTotals } from './invoice-calculations';

export interface AccountingSummary {
  /** Total invoiced value of non-cancelled invoices, lifetime. */
  invoicedMinor: number;
  collectedMinor: number;
  cashBalanceMinor: number;
  outstandingMinor: number;
  overdueMinor: number;
  overdueCount: number;
  expensesMinor: number;
  profitMinor: number;
  /** Last 12 calendar months, oldest first — income vs expenses for the P/L chart. */
  monthly: { month: string; incomeMinor: number; expenseMinor: number }[];
  expensesByCategory: { category: string; amountMinor: number }[];
}

@Injectable()
export class AccountingService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(): Promise<AccountingSummary> {
    const [payments, expenses, invoices, paymentAccounts] = await Promise.all([
      this.prisma.payment.findMany({ select: { amountMinor: true, paidAt: true } }),
      this.prisma.expense.findMany({ select: { amountMinor: true, spentAt: true, category: true } }),
      this.prisma.invoice.findMany({
        where: { status: { not: InvoiceStatus.CANCELLED } },
        select: {
          id: true,
          dueDate: true,
          taxRate: true,
          discountMinor: true,
          items: { select: { quantity: true, unitPriceMinor: true } },
          payments: { select: { amountMinor: true } },
        },
      }),
      this.prisma.chartAccount.findMany({
        where: { type: AccountType.ASSET, isPaymentAccount: true },
        select: { id: true },
      }),
    ]);
    const cashTotals = await this.prisma.journalLine.aggregate({
      where: { accountId: { in: paymentAccounts.map((account) => account.id) } },
      _sum: { debitMinor: true, creditMinor: true },
    });

    const collected = payments.reduce((sum, p) => sum + p.amountMinor, 0);
    const expensesTotal = expenses.reduce((sum, e) => sum + e.amountMinor, 0);
    const cashBalance =
      (cashTotals._sum.debitMinor ?? 0) - (cashTotals._sum.creditMinor ?? 0);

    let invoiced = 0;
    let outstanding = 0;
    let overdueMinor = 0;
    let overdueCount = 0;
    const now = Date.now();
    for (const invoice of invoices) {
      const { total } = computeTotals(invoice, invoice.items);
      invoiced += total;
      const paid = invoice.payments.reduce((sum, p) => sum + p.amountMinor, 0);
      const due = Math.max(total - paid, 0);
      outstanding += due;
      if (due > 0 && invoice.dueDate.getTime() < now) {
        overdueMinor += due;
        overdueCount += 1;
      }
    }

    const monthly = this.buildMonthly(payments, expenses);
    const expensesByCategory = this.buildCategoryBreakdown(expenses);

    return {
      invoicedMinor: invoiced,
      collectedMinor: collected,
      cashBalanceMinor: cashBalance,
      outstandingMinor: outstanding,
      overdueMinor,
      overdueCount,
      expensesMinor: expensesTotal,
      profitMinor: collected - expensesTotal,
      monthly,
      expensesByCategory,
    };
  }

  /** Last 12 months, oldest first. Income = payments received, not invoiced value. */
  private buildMonthly(
    payments: { amountMinor: number; paidAt: Date }[],
    expenses: { amountMinor: number; spentAt: Date }[],
  ) {
    const months: { month: string; incomeMinor: number; expenseMinor: number }[] = [];
    const cursor = new Date();
    cursor.setDate(1);
    cursor.setHours(0, 0, 0, 0);
    for (let i = 11; i >= 0; i -= 1) {
      const start = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;
      const incomeMinor = payments
        .filter((p) => p.paidAt >= start && p.paidAt < end)
        .reduce((sum, p) => sum + p.amountMinor, 0);
      const expenseMinor = expenses
        .filter((e) => e.spentAt >= start && e.spentAt < end)
        .reduce((sum, e) => sum + e.amountMinor, 0);
      months.push({ month: key, incomeMinor, expenseMinor });
    }
    return months;
  }

  private buildCategoryBreakdown(expenses: { amountMinor: number; category: string }[]) {
    const totals = new Map<string, number>();
    for (const expense of expenses) {
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amountMinor);
    }
    return [...totals.entries()]
      .map(([category, amountMinor]) => ({ category, amountMinor }))
      .sort((a, b) => b.amountMinor - a.amountMinor);
  }
}
