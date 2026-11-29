import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateExpenseDto, CreateInvoiceDto, CreatePaymentDto, UpdateExpenseDto, UpdateInvoiceDto, UpdateCatalogItemDto, UpsertCatalogItemDto } from './dto';

/** Sums item lines: quantity × unit price, in minor units. */
function subtotalMinor(items: { quantity: number; unitPriceMinor: number }[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPriceMinor, 0);
}

/** Total = subtotal − discount, plus tax on the discounted subtotal. */
export function computeTotals(
  invoice: { taxRate: number; discountMinor: number },
  items: { quantity: number; unitPriceMinor: number }[],
) {
  const subtotal = subtotalMinor(items);
  const discount = Math.min(invoice.discountMinor, subtotal);
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * invoice.taxRate) / 100);
  return { subtotal, discount, tax, total: taxable + tax };
}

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
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.invoice
      .findMany({ include: invoiceInclude, orderBy: [{ issueDate: 'desc' }, { createdAt: 'desc' }] })
      .then((rows) => rows.map(withTotals));
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id }, include: invoiceInclude });
    if (!invoice) throw new NotFoundException('That invoice no longer exists.');
    return withTotals(invoice);
  }

  async create(dto: CreateInvoiceDto) {
    if (!dto.items.length) throw new BadRequestException('An invoice needs at least one line item.');

    const number = await this.nextNumber(dto.issueDate ? new Date(dto.issueDate) : new Date());

    const invoice = await this.prisma.invoice.create({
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
        notes: dto.notes?.trim() || null,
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
    return withTotals(invoice);
  }

  async update(id: string, dto: UpdateInvoiceDto) {
    const existing = await this.prisma.invoice.findUnique({ where: { id }, include: { items: true } });
    if (!existing) throw new NotFoundException('That invoice no longer exists.');

    const items = dto.items ?? existing.items;
    if ('items' in dto && dto.items && !dto.items.length) {
      throw new BadRequestException('An invoice needs at least one line item.');
    }

    const invoice = await this.prisma.$transaction(async (tx) => {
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
      return tx.invoice.update({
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
          ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
        },
        include: invoiceInclude,
      });
    });
    return withTotals(invoice);
  }

  async remove(id: string) {
    await this.prisma.invoice.delete({ where: { id } });
    return { id, deleted: true };
  }

  /** Records a payment, then re-derives the invoice status from what's paid. */
  async addPayment(invoiceId: string, dto: CreatePaymentDto) {
    const invoice = await this.findOne(invoiceId);
    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cancelled invoices cannot take payments.');
    }
    if (dto.amountMinor > invoice.dueMinor) {
      throw new BadRequestException('Payment exceeds the amount still due on this invoice.');
    }

    await this.prisma.payment.create({
      data: {
        invoiceId,
        amountMinor: dto.amountMinor,
        method: dto.method ?? 'BANK_TRANSFER',
        reference: dto.reference?.trim() || null,
        note: dto.note?.trim() || null,
        ...(dto.paidAt ? { paidAt: new Date(dto.paidAt) } : {}),
      },
    });

    const fresh = await this.findOne(invoiceId);
    const status =
      fresh.dueMinor === 0
        ? InvoiceStatus.PAID
        : fresh.paidMinor > 0
          ? InvoiceStatus.PARTIALLY_PAID
          : fresh.status === InvoiceStatus.DRAFT
            ? InvoiceStatus.SENT
            : fresh.status;
    await this.prisma.invoice.update({ where: { id: invoiceId }, data: { status } });
    return this.findOne(invoiceId);
  }

  async removePayment(invoiceId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({ where: { id: paymentId, invoiceId } });
    if (!payment) throw new NotFoundException('That payment no longer exists.');
    await this.prisma.payment.delete({ where: { id: paymentId } });

    const fresh = await this.findOne(invoiceId);
    const status =
      fresh.paidMinor === 0
        ? InvoiceStatus.SENT
        : fresh.dueMinor > 0
          ? InvoiceStatus.PARTIALLY_PAID
          : InvoiceStatus.PAID;
    await this.prisma.invoice.update({ where: { id: invoiceId }, data: { status } });
    return this.findOne(invoiceId);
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
}

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.expense.findMany({ orderBy: { spentAt: 'desc' } });
  }

  create(dto: CreateExpenseDto) {
    return this.prisma.expense.create({
      data: {
        description: dto.description.trim(),
        category: dto.category ?? 'OTHER',
        vendor: dto.vendor?.trim() || null,
        amountMinor: dto.amountMinor,
        ...(dto.spentAt ? { spentAt: new Date(dto.spentAt) } : {}),
      },
    });
  }

  async update(id: string, dto: UpdateExpenseDto) {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('That expense no longer exists.');
    return this.prisma.expense.update({
      where: { id },
      data: {
        ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.vendor !== undefined ? { vendor: dto.vendor?.trim() || null } : {}),
        ...(dto.amountMinor !== undefined ? { amountMinor: dto.amountMinor } : {}),
        ...(dto.spentAt !== undefined ? { spentAt: new Date(dto.spentAt) } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.prisma.expense.delete({ where: { id } });
    return { id, deleted: true };
  }
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.catalogItem.findMany({
      orderBy: [{ kind: 'asc' }, { name: 'asc' }],
    });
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
      purchasePriceMinor: dto.purchasePriceMinor ?? 0,
      notes: dto.notes?.trim() || null,
      active: dto.active ?? true,
    };
  }
}
