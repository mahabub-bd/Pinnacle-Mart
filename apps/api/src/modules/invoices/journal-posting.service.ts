import { Injectable } from '@nestjs/common';
import { ExpenseCategory, InvoiceStatus, JournalSourceType, PaymentMethod, Prisma } from '@prisma/client';
import { computeTotals } from './invoice-calculations';

type Transaction = Prisma.TransactionClient;

export const DEFAULT_EXPENSE_ACCOUNT_ID: Record<ExpenseCategory, string> = {
  SALARY: 'account_5000',
  SOFTWARE: 'account_5010',
  MARKETING: 'account_5020',
  INFRASTRUCTURE: 'account_5030',
  OFFICE: 'account_5040',
  TRAVEL: 'account_5050',
  DOMAIN_PURCHASE: 'account_5030',
  DOMAIN_RENEWAL: 'account_5030',
  VPS_SERVER_CHARGE: 'account_5100',
  EMAIL_SUBSCRIPTION_CHARGE: 'account_5010',
  BULK_SMS_PURCHASE: 'account_5020',
  PRODUCT_PURCHASE: 'account_5100',
  OTHER: 'account_5060',
};

export const DEFAULT_PAYMENT_ACCOUNT_ID: Record<PaymentMethod, string> = {
  CASH: 'account_1000',
  BANK_TRANSFER: 'account_1010',
  CARD: 'account_1020',
  MOBILE_WALLET: 'account_1030',
  OTHER: 'account_1040',
};

type JournalLineInput = {
  accountId: string;
  debitMinor: number;
  creditMinor: number;
};

@Injectable()
export class JournalPostingService {
  async syncInvoice(
    tx: Transaction,
    invoice: {
      id: string;
      number: string;
      status: InvoiceStatus;
      issueDate: Date;
      taxRate: number;
      discountMinor: number;
      revenueAccountId: string;
      discountAccountId: string;
      items: { quantity: number; unitPriceMinor: number }[];
    },
  ): Promise<void> {
    await this.removeSource(tx, JournalSourceType.INVOICE, invoice.id);
    if (invoice.status === InvoiceStatus.DRAFT || invoice.status === InvoiceStatus.CANCELLED) return;

    const { subtotal, discount, tax, total } = computeTotals(invoice, invoice.items);
    if (total === 0 && subtotal === 0) return;
    await this.createEntry(tx, {
      sourceType: JournalSourceType.INVOICE,
      sourceId: invoice.id,
      entryDate: invoice.issueDate,
      description: `Invoice ${invoice.number}`,
      lines: [
        { accountId: 'account_1100', debitMinor: total, creditMinor: 0 },
        ...(subtotal > 0
          ? [{ accountId: invoice.revenueAccountId, debitMinor: 0, creditMinor: subtotal }]
          : []),
        ...(discount > 0
          ? [{ accountId: invoice.discountAccountId, debitMinor: discount, creditMinor: 0 }]
          : []),
        ...(tax > 0 ? [{ accountId: 'account_2200', debitMinor: 0, creditMinor: tax }] : []),
      ],
    });
  }

  async syncPayment(
    tx: Transaction,
    payment: {
      id: string;
      invoiceId: string;
      invoiceNumber: string;
      amountMinor: number;
      paymentAccountId: string;
      paidAt: Date;
    },
  ): Promise<void> {
    await this.removeSource(tx, JournalSourceType.PAYMENT, payment.id);
    await this.createEntry(tx, {
      sourceType: JournalSourceType.PAYMENT,
      sourceId: payment.id,
      entryDate: payment.paidAt,
      description: `Payment for invoice ${payment.invoiceNumber}`,
      lines: [
        {
          accountId: payment.paymentAccountId,
          debitMinor: payment.amountMinor,
          creditMinor: 0,
        },
        { accountId: 'account_1100', debitMinor: 0, creditMinor: payment.amountMinor },
      ],
    });
  }

  async syncExpense(
    tx: Transaction,
    expense: {
      id: string;
      description: string;
      category: ExpenseCategory;
      amountMinor: number;
      spentAt: Date;
      expenseAccountId: string;
      paymentAccountId: string;
    },
  ): Promise<void> {
    await this.removeSource(tx, JournalSourceType.EXPENSE, expense.id);
    await this.createEntry(tx, {
      sourceType: JournalSourceType.EXPENSE,
      sourceId: expense.id,
      entryDate: expense.spentAt,
      description: expense.description,
      lines: [
        {
          accountId: expense.expenseAccountId,
          debitMinor: expense.amountMinor,
          creditMinor: 0,
        },
        { accountId: expense.paymentAccountId, debitMinor: 0, creditMinor: expense.amountMinor },
      ],
    });
  }

  removeSource(tx: Transaction, sourceType: JournalSourceType, sourceId: string) {
    return tx.journalEntry.deleteMany({ where: { sourceType, sourceId } });
  }

  private async createEntry(
    tx: Transaction,
    entry: {
      sourceType: JournalSourceType;
      sourceId: string;
      entryDate: Date;
      description: string;
      lines: JournalLineInput[];
    },
  ): Promise<void> {
    const lines = entry.lines.filter((line) => line.debitMinor > 0 || line.creditMinor > 0);
    const debits = lines.reduce((sum, line) => sum + line.debitMinor, 0);
    const credits = lines.reduce((sum, line) => sum + line.creditMinor, 0);
    if (debits !== credits) {
      throw new Error(`Unbalanced journal entry for ${entry.sourceType} ${entry.sourceId}.`);
    }
    if (lines.length < 2) return;

    await tx.journalEntry.create({
      data: {
        sourceType: entry.sourceType,
        sourceId: entry.sourceId,
        entryDate: entry.entryDate,
        description: entry.description,
        lines: { create: lines },
      },
    });
  }
}
