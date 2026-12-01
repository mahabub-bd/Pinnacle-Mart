import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountType, ExpenseCategory, InvoiceStatus, JournalSourceType, PaymentMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { listWithPagination, type AdminListQuery } from '../../common/pagination';
import { CreateExpenseDto, CreateInvoiceDto, CreatePaymentDto, UpdateExpenseDto, UpdateInvoiceDto, UpdateCatalogItemDto, UpsertCatalogItemDto } from './dto';
import { computeTotals } from './invoice-calculations';
import {
  DEFAULT_EXPENSE_ACCOUNT_ID,
  DEFAULT_PAYMENT_ACCOUNT_ID,
  JournalPostingService,
} from './journal-posting.service';

const invoiceInclude = {
  items: { orderBy: { order: 'asc' } },
  payments: { orderBy: { paidAt: 'desc' } },
} satisfies Prisma.InvoiceInclude;

type InvoiceWithRelations = Prisma.InvoiceGetPayload<{ include: typeof invoiceInclude }>;

/** Attaches computed money fields (paid, due, overdue) to a raw invoice. */
export function withTotals(invoice: InvoiceWithRelations) {
  const { subtotal, discount, tax, total } = computeTotals(invoice, invoice.items);
  const paid = invoice.payments.reduce((sum, payment) => sum + payment.amountMinor, 0);
  const overdue =
    invoice.status !== InvoiceStatus.PAID &&
    invoice.status !== InvoiceStatus.CANCELLED &&
    invoice.dueDate.getTime() < Date.now();
  return {
    ...invoice,
    subtotalMinor: subtotal,
    discountMinorApplied: discount,
    taxMinor: tax,
    totalMinor: total,
    paidMinor: paid,
    dueMinor: Math.max(total - paid, 0),
    overdue,
  };
}

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly journal: JournalPostingService,
  ) {}

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const status = search?.toUpperCase();
    const statusFilter = Object.values(InvoiceStatus).includes(status as InvoiceStatus)
      ? [{ status: status as InvoiceStatus }]
      : [];
    const where: Prisma.InvoiceWhereInput = search
      ? {
          OR: [
            { number: { contains: search, mode: 'insensitive' } },
            { clientName: { contains: search, mode: 'insensitive' } },
            ...statusFilter,
          ],
        }
      : {};
    const orderBy = [{ issueDate: 'desc' as const }, { createdAt: 'desc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.invoice.count({ where }),
      async (skip, take) =>
        (
          await this.prisma.invoice.findMany({
            where,
            include: invoiceInclude,
            orderBy,
            ...(skip !== undefined ? { skip, take } : {}),
          })
        ).map(withTotals),
    );
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id }, include: invoiceInclude });
    if (!invoice) throw new NotFoundException('That invoice no longer exists.');
    return withTotals(invoice);
  }

  async create(dto: CreateInvoiceDto) {
    if (!dto.items.length) throw new BadRequestException('An invoice needs at least one line item.');

    const number = await this.nextNumber(dto.issueDate ? new Date(dto.issueDate) : new Date());

    const invoice = await this.prisma.$transaction(async (tx) => {
      const revenueAccountId = dto.revenueAccountId ?? 'account_4000';
      const discountAccountId = dto.discountAccountId ?? 'account_4090';
      await this.assertAccount(tx, revenueAccountId, AccountType.REVENUE);
      await this.assertAccount(tx, discountAccountId, AccountType.REVENUE);
      if ((dto.discountMinor ?? 0) > 0 && revenueAccountId === discountAccountId) {
        throw new BadRequestException('Choose a separate account for invoice discounts.');
      }
      const created = await tx.invoice.create({
        data: {
          number,
          clientName: dto.clientName.trim(),
          clientEmail: dto.clientEmail?.trim() || null,
          clientPhone: dto.clientPhone?.trim() || null,
          clientAddress: dto.clientAddress?.trim() || null,
          status: dto.status ?? 'DRAFT',
          issueDate: new Date(dto.issueDate),
          dueDate: new Date(dto.dueDate),
          taxRate: dto.taxRate ?? 0,
          discountMinor: dto.discountMinor ?? 0,
          usdToBdtRate: dto.usdToBdtRate ?? 0,
          notes: dto.notes?.trim() || null,
          revenueAccountId,
          discountAccountId,
          items: {
            create: dto.items.map((item, index) => ({
              catalogItemId: item.catalogItemId ?? null,
              description: item.description.trim(),
              quantity: item.quantity,
              unitPriceMinor: item.unitPriceMinor,
              order: index,
            })),
          },
        },
        include: invoiceInclude,
      });
      await this.journal.syncInvoice(tx, created);
      return created;
    });
    return withTotals(invoice);
  }

  async update(id: string, dto: UpdateInvoiceDto) {
    const existing = await this.prisma.invoice.findUnique({
      where: { id },
      include: { items: true, payments: { select: { amountMinor: true } } },
    });
    if (!existing) throw new NotFoundException('That invoice no longer exists.');

    const items = dto.items ?? existing.items;
    if ('items' in dto && dto.items && !dto.items.length) {
      throw new BadRequestException('An invoice needs at least one line item.');
    }
    const totalPaid = existing.payments.reduce((sum, payment) => sum + payment.amountMinor, 0);
    const nextTotal = computeTotals(
      { taxRate: dto.taxRate ?? existing.taxRate, discountMinor: dto.discountMinor ?? existing.discountMinor },
      items,
    ).total;
    if (nextTotal < totalPaid) {
      throw new BadRequestException('The invoice total cannot be lower than payments already recorded.');
    }
    if (totalPaid > 0 && (dto.status === InvoiceStatus.CANCELLED || dto.status === InvoiceStatus.DRAFT)) {
      throw new BadRequestException('An invoice with payments cannot be cancelled or returned to draft.');
    }

    const invoice = await this.prisma.$transaction(async (tx) => {
      const revenueAccountId = dto.revenueAccountId ?? existing.revenueAccountId;
      const discountAccountId = dto.discountAccountId ?? existing.discountAccountId;
      const discountMinor = dto.discountMinor ?? existing.discountMinor;
      if (revenueAccountId !== existing.revenueAccountId) {
        await this.assertAccount(tx, revenueAccountId, AccountType.REVENUE);
      }
      if (discountAccountId !== existing.discountAccountId) {
        await this.assertAccount(tx, discountAccountId, AccountType.REVENUE);
      }
      if (discountMinor > 0 && revenueAccountId === discountAccountId) {
        throw new BadRequestException('Choose a separate account for invoice discounts.');
      }
      if (dto.items) {
        await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
        await tx.invoiceItem.createMany({
          data: dto.items.map((item, index) => ({
            invoiceId: id,
            catalogItemId: item.catalogItemId ?? null,
            description: item.description.trim(),
            quantity: item.quantity,
            unitPriceMinor: item.unitPriceMinor,
            order: index,
          })),
        });
      }
      const updated = await tx.invoice.update({
        where: { id },
        data: {
          ...(dto.clientName !== undefined ? { clientName: dto.clientName.trim() } : {}),
          ...(dto.clientEmail !== undefined ? { clientEmail: dto.clientEmail?.trim() || null } : {}),
          ...(dto.clientPhone !== undefined ? { clientPhone: dto.clientPhone?.trim() || null } : {}),
          ...(dto.clientAddress !== undefined ? { clientAddress: dto.clientAddress?.trim() || null } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.issueDate !== undefined ? { issueDate: new Date(dto.issueDate) } : {}),
          ...(dto.dueDate !== undefined ? { dueDate: new Date(dto.dueDate) } : {}),
          ...(dto.taxRate !== undefined ? { taxRate: dto.taxRate } : {}),
          ...(dto.discountMinor !== undefined ? { discountMinor: dto.discountMinor } : {}),
          ...(dto.usdToBdtRate !== undefined ? { usdToBdtRate: dto.usdToBdtRate } : {}),
          ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
          ...(dto.revenueAccountId !== undefined ? { revenueAccountId } : {}),
          ...(dto.discountAccountId !== undefined ? { discountAccountId } : {}),
        },
        include: invoiceInclude,
      });
      await this.journal.syncInvoice(tx, updated);
      return updated;
    });
    return withTotals(invoice);
  }

  async remove(id: string) {
    await this.prisma.$transaction(async (tx) => {
      const payments = await tx.payment.findMany({ where: { invoiceId: id }, select: { id: true } });
      await tx.journalEntry.deleteMany({
        where: { sourceType: JournalSourceType.INVOICE, sourceId: id },
      });
      if (payments.length > 0) {
        await tx.journalEntry.deleteMany({
          where: {
            sourceType: JournalSourceType.PAYMENT,
            sourceId: { in: payments.map((payment) => payment.id) },
          },
        });
      }
      await tx.invoice.delete({ where: { id } });
    });
    return { id, deleted: true };
  }

  /** Records a payment, then re-derives the invoice status from what's paid. */
  async addPayment(invoiceId: string, dto: CreatePaymentDto) {
    const invoice = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.invoice.findUnique({ where: { id: invoiceId }, include: invoiceInclude });
      if (!existing) throw new NotFoundException('That invoice no longer exists.');
      const current = withTotals(existing);
      if (current.status === InvoiceStatus.CANCELLED) {
        throw new BadRequestException('Cancelled invoices cannot take payments.');
      }
      if (dto.amountMinor > current.dueMinor) {
        throw new BadRequestException('Payment exceeds the amount still due on this invoice.');
      }
      const method = dto.method ?? PaymentMethod.BANK_TRANSFER;
      const accountId = dto.paymentAccountId ?? DEFAULT_PAYMENT_ACCOUNT_ID[method];
      await this.assertAccount(tx, accountId, AccountType.ASSET, true);

      const payment = await tx.payment.create({
        data: {
          invoiceId,
          amountMinor: dto.amountMinor,
          method,
          paymentAccountId: accountId,
          reference: dto.reference?.trim() || null,
          note: dto.note?.trim() || null,
          ...(dto.paidAt ? { paidAt: new Date(dto.paidAt) } : {}),
        },
      });

      const paidMinor = current.paidMinor + payment.amountMinor;
      const status =
        paidMinor >= current.totalMinor
          ? InvoiceStatus.PAID
          : paidMinor > 0
            ? InvoiceStatus.PARTIALLY_PAID
            : current.status === InvoiceStatus.DRAFT
              ? InvoiceStatus.SENT
              : current.status;
      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status },
        include: invoiceInclude,
      });
      await this.journal.syncInvoice(tx, updated);
      await this.journal.syncPayment(tx, {
        ...payment,
        invoiceNumber: existing.number,
      });
      return updated;
    });
    return withTotals(invoice);
  }

  async removePayment(invoiceId: string, paymentId: string) {
    const invoice = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.invoice.findUnique({ where: { id: invoiceId }, include: invoiceInclude });
      if (!existing) throw new NotFoundException('That invoice no longer exists.');
      if (!existing.payments.some((payment) => payment.id === paymentId)) {
        throw new NotFoundException('That payment no longer exists.');
      }

      await this.journal.removeSource(tx, JournalSourceType.PAYMENT, paymentId);
      await tx.payment.delete({ where: { id: paymentId } });
      const fresh = tx.invoice.findUniqueOrThrow({ where: { id: invoiceId }, include: invoiceInclude });
      const current = withTotals(await fresh);
      const status =
        current.paidMinor === 0
          ? InvoiceStatus.SENT
          : current.dueMinor > 0
            ? InvoiceStatus.PARTIALLY_PAID
            : InvoiceStatus.PAID;
      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status },
        include: invoiceInclude,
      });
      await this.journal.syncInvoice(tx, updated);
      return updated;
    });
    return withTotals(invoice);
  }

  /** INV-2026-0001 — sequential per calendar year, computed in a transaction. */
  private async nextNumber(date: Date): Promise<string> {
    const year = date.getFullYear();
    return this.prisma.$transaction(async (tx) => {
      const last = await tx.invoice.findFirst({
        where: { number: { startsWith: `INV-${year}-` } },
        orderBy: { number: 'desc' },
        select: { number: true },
      });
      const lastSeq = Number.parseInt(last?.number.slice(-4) ?? '0', 10);
      return `INV-${year}-${String(lastSeq + 1).padStart(4, '0')}`;
    });
  }

  private async assertAccount(
    tx: Prisma.TransactionClient,
    id: string,
    type: AccountType,
    paymentAccount = false,
  ): Promise<void> {
    const account = await tx.chartAccount.findUnique({ where: { id } });
    if (!account?.active || account.type !== type || (paymentAccount && !account.isPaymentAccount)) {
      throw new BadRequestException(
        paymentAccount
          ? 'Choose an active cash or bank account for this payment.'
          : 'Choose an active account of the required type.',
      );
    }
  }
}

@Injectable()
export class ExpensesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly journal: JournalPostingService,
  ) {}

  async findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const validCategory = Object.values(ExpenseCategory).includes(query.category as ExpenseCategory)
      ? (query.category as ExpenseCategory)
      : undefined;
    const searchCategory = search?.toUpperCase();
    const searchCategoryFilter = Object.values(ExpenseCategory).includes(searchCategory as ExpenseCategory)
      ? [{ category: searchCategory as ExpenseCategory }]
      : [];
    const where: Prisma.ExpenseWhereInput = {
      ...(validCategory ? { category: validCategory } : {}),
      ...(search
        ? {
            OR: [
              { description: { contains: search, mode: 'insensitive' } },
              { vendor: { is: { name: { contains: search, mode: 'insensitive' } } } },
              ...searchCategoryFilter,
            ],
          }
        : {}),
    };
    const orderBy = { spentAt: 'desc' as const };
    const result = await listWithPagination(
      query.page,
      () => this.prisma.expense.count({ where }),
      (skip, take) =>
        this.prisma.expense.findMany({
          where,
          include: {
            vendor: { select: { id: true, name: true, active: true } },
            expenseAccount: { select: { id: true, code: true, name: true, active: true } },
            paymentAccount: { select: { id: true, code: true, name: true, active: true } },
          },
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );

    if (Array.isArray(result)) return result;
    const [categoryTotals, visibleTotal, vendorOptions] = await Promise.all([
      this.prisma.expense.groupBy({
        by: ['category'],
        _sum: { amountMinor: true },
      }),
      this.prisma.expense.aggregate({ where, _sum: { amountMinor: true } }),
      this.prisma.vendor.findMany({
        where: { active: true },
        select: { id: true, name: true, active: true },
        orderBy: { name: 'asc' },
      }),
    ]);
    return {
      ...result,
      categoryTotals: categoryTotals.map((row) => ({
        category: row.category,
        total: row._sum.amountMinor ?? 0,
      })),
      visibleTotal: visibleTotal._sum.amountMinor ?? 0,
      vendors: vendorOptions,
    };
  }

  async create(dto: CreateExpenseDto) {
    const category = dto.category ?? ExpenseCategory.OTHER;
    const expenseAccountId = dto.expenseAccountId ?? DEFAULT_EXPENSE_ACCOUNT_ID[category];
    const paymentAccountId = dto.paymentAccountId ?? 'account_1010';
    const currency = dto.currency ?? 'BDT';
    return this.prisma.$transaction(async (tx) => {
      await this.assertPaymentAccount(tx, paymentAccountId);
      await this.assertExpenseAccount(tx, expenseAccountId);
      if (dto.vendorId) await this.assertVendor(tx, dto.vendorId);
      const usdToBdtRate = currency === 'USD' ? await this.currentUsdToBdtRate(tx) : 0;
      const amountMinor = currency === 'USD' ? Math.round(dto.amountMinor * usdToBdtRate) : dto.amountMinor;
      const expense = await tx.expense.create({
        data: {
          description: dto.description.trim(),
          category,
          vendorId: dto.vendorId || null,
          amountMinor,
          currency,
          sourceAmountMinor: dto.amountMinor,
          usdToBdtRate,
          expenseAccountId,
          paymentAccountId,
          ...(dto.spentAt ? { spentAt: new Date(dto.spentAt) } : {}),
        },
      });
      await this.journal.syncExpense(tx, expense);
      return expense;
    });
  }

  async update(id: string, dto: UpdateExpenseDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.expense.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('That expense no longer exists.');
      const category = dto.category ?? existing.category;
      const vendorId = dto.vendorId === undefined ? existing.vendorId : dto.vendorId || null;
      const paymentAccountId = dto.paymentAccountId ?? existing.paymentAccountId;
      const expenseAccountId =
        dto.expenseAccountId ??
        (dto.category !== undefined ? DEFAULT_EXPENSE_ACCOUNT_ID[category] : existing.expenseAccountId);
      if (paymentAccountId !== existing.paymentAccountId) {
        await this.assertPaymentAccount(tx, paymentAccountId);
      }
      if (expenseAccountId !== existing.expenseAccountId) {
        await this.assertExpenseAccount(tx, expenseAccountId);
      }
      if (vendorId && vendorId !== existing.vendorId) await this.assertVendor(tx, vendorId);
      const currency = dto.currency ?? existing.currency;
      const reprice = dto.amountMinor !== undefined || dto.currency !== undefined;
      let amountMinor = existing.amountMinor;
      let sourceAmountMinor = existing.sourceAmountMinor;
      let usdToBdtRate = existing.usdToBdtRate;
      if (reprice) {
        sourceAmountMinor = dto.amountMinor ?? existing.sourceAmountMinor ?? existing.amountMinor;
        usdToBdtRate = currency === 'USD' ? await this.currentUsdToBdtRate(tx) : 0;
        amountMinor = currency === 'USD' ? Math.round(sourceAmountMinor * usdToBdtRate) : sourceAmountMinor;
      }
      const expense = await tx.expense.update({
        where: { id },
        data: {
          ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
          ...(dto.category !== undefined ? { category } : {}),
          ...(dto.vendorId !== undefined ? { vendorId } : {}),
          ...(reprice ? { amountMinor, currency, sourceAmountMinor, usdToBdtRate } : {}),
          expenseAccountId,
          paymentAccountId,
          ...(dto.spentAt !== undefined ? { spentAt: new Date(dto.spentAt) } : {}),
        },
      });
      await this.journal.syncExpense(tx, expense);
      return expense;
    });
  }

  async remove(id: string) {
    await this.prisma.$transaction(async (tx) => {
      await this.journal.removeSource(tx, JournalSourceType.EXPENSE, id);
      await tx.expense.delete({ where: { id } });
    });
    return { id, deleted: true };
  }

  private async assertPaymentAccount(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const account = await tx.chartAccount.findUnique({ where: { id } });
    if (!account?.active || !account.isPaymentAccount || account.type !== AccountType.ASSET) {
      throw new BadRequestException('Choose an active cash or bank account for this expense.');
    }
  }

  private async assertExpenseAccount(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const account = await tx.chartAccount.findUnique({ where: { id } });
    if (!account?.active || account.type !== AccountType.EXPENSE) {
      throw new BadRequestException('Choose an active expense account.');
    }
  }

  private async assertVendor(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const vendor = await tx.vendor.findUnique({ where: { id } });
    if (!vendor?.active) {
      throw new BadRequestException('Choose an active vendor.');
    }
  }

  private async currentUsdToBdtRate(tx: Prisma.TransactionClient): Promise<number> {
    const settings = await tx.siteSetting.findUnique({ where: { id: 1 }, select: { usdToBdtRate: true } });
    if (!settings || settings.usdToBdtRate <= 0) {
      throw new BadRequestException('Set the USD to BDT rate in Site settings before recording a USD expense.');
    }
    return settings.usdToBdtRate;
  }
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: AdminListQuery = {}) {
    const search = query.search?.trim();
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { category: { contains: search, mode: 'insensitive' as const } },
            ...(search.toUpperCase() === 'SERVICE' || search.toUpperCase() === 'PRODUCT'
              ? [{ kind: search.toUpperCase() as 'SERVICE' | 'PRODUCT' }]
              : []),
          ],
        }
      : {};
    const orderBy = [{ kind: 'asc' as const }, { name: 'asc' as const }];
    return listWithPagination(
      query.page,
      () => this.prisma.catalogItem.count({ where }),
      (skip, take) =>
        this.prisma.catalogItem.findMany({
          where,
          orderBy,
          ...(skip !== undefined ? { skip, take } : {}),
        }),
    );
  }

  create(dto: UpsertCatalogItemDto) {
    return this.prisma.catalogItem.create({ data: this.data(dto) });
  }

  async update(id: string, dto: UpdateCatalogItemDto) {
    const existing = await this.prisma.catalogItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That catalog item no longer exists.');
    return this.prisma.catalogItem.update({
      where: { id },
      data: this.data({
        name: dto.name ?? existing.name,
        kind: dto.kind ?? existing.kind,
        category: dto.category ?? existing.category ?? undefined,
        unit: dto.unit ?? existing.unit ?? undefined,
        salePriceMinor: dto.salePriceMinor ?? existing.salePriceMinor,
        currency: dto.currency ?? existing.currency,
        purchasePriceMinor: dto.purchasePriceMinor ?? existing.purchasePriceMinor,
        notes: dto.notes ?? existing.notes ?? undefined,
        active: dto.active ?? existing.active,
      }),
    });
  }

  async remove(id: string) {
    await this.prisma.catalogItem.delete({ where: { id } });
    return { id, deleted: true };
  }

  private data(dto: UpsertCatalogItemDto) {
    return {
      name: dto.name.trim(),
      kind: dto.kind ?? 'SERVICE',
      category: dto.category?.trim() || null,
      unit: dto.unit?.trim() || null,
      salePriceMinor: dto.salePriceMinor,
      currency: dto.currency ?? 'BDT',
      purchasePriceMinor: dto.purchasePriceMinor ?? 0,
      notes: dto.notes?.trim() || null,
      active: dto.active ?? true,
    };
  }
}
