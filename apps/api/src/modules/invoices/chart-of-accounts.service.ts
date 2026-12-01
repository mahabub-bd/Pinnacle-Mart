import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountType, JournalSourceType, Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ADMIN_PAGE_SIZE,
  type AdminListQuery,
  type PaginatedResult,
  paginateArray,
} from '../../common/pagination';
import { CreateChartAccountDto, CreateFundsTransferDto, CreateManualJournalDto, CreateOpeningBalanceDto, UpdateChartAccountDto } from './chart-of-accounts.dto';

type ChartAccountWithBalance = Prisma.ChartAccountGetPayload<object> & { balanceMinor: number };
type AccountSummary = {
  total: number;
  active: number;
  byType: Record<AccountType, { count: number; balanceMinor: number }>;
};

@Injectable()
export class ChartOfAccountsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<ChartAccountWithBalance[]>;
  findAll(
    query: AdminListQuery,
  ): Promise<
    ChartAccountWithBalance[] | (PaginatedResult<ChartAccountWithBalance> & { summary: AccountSummary })
  >;
  async findAll(query: AdminListQuery = {}) {
    const [accounts, totals] = await Promise.all([
      this.prisma.chartAccount.findMany({ orderBy: { code: 'asc' } }),
      this.prisma.journalLine.groupBy({
        by: ['accountId'],
        _sum: { debitMinor: true, creditMinor: true },
      }),
    ]);
    const totalsByAccount = new Map(totals.map((row) => [row.accountId, row._sum]));

    const balances = accounts.map((account) => {
      const amounts = totalsByAccount.get(account.id);
      const debits = amounts?.debitMinor ?? 0;
      const credits = amounts?.creditMinor ?? 0;
      const debitNormal = account.type === AccountType.ASSET || account.type === AccountType.EXPENSE;
      return {
        ...account,
        balanceMinor: debitNormal ? debits - credits : credits - debits,
      };
    });

    const search = query.search?.trim().toLowerCase();
    const filtered = search
      ? balances.filter((account) =>
          [account.code, account.name, account.type].some((value) =>
            value.toLowerCase().includes(search),
          ),
        )
      : balances;
    if (query.page === undefined) return filtered;

    const pageCount = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
    const requestedPage = Number(query.page);
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, pageCount)
      : 1;
    const byType = {} as AccountSummary['byType'];
    for (const type of Object.values(AccountType)) {
      const typeAccounts = balances.filter((account) => account.type === type);
      byType[type] = {
        count: typeAccounts.length,
        balanceMinor: typeAccounts.reduce((sum, account) => sum + account.balanceMinor, 0),
      };
    }
    return {
      items: filtered.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE),
      total: filtered.length,
      page,
      limit: ADMIN_PAGE_SIZE,
      pageCount,
      summary: { total: balances.length, active: balances.filter((account) => account.active).length, byType },
    };
  }

  paymentAccounts() {
    return this.accountsOfType(AccountType.ASSET, { isPaymentAccount: true });
  }

  expenseAccounts() {
    return this.accountsOfType(AccountType.EXPENSE);
  }

  revenueAccounts() {
    return this.accountsOfType(AccountType.REVENUE);
  }

  discountAccounts() {
    return this.accountsOfType(AccountType.REVENUE);
  }

  async accountJournal(accountId: string, page?: string) {
    const account = await this.prisma.chartAccount.findUnique({ where: { id: accountId } });
    if (!account) throw new NotFoundException('That account no longer exists.');

    const lines = await this.prisma.journalLine.findMany({
      where: { accountId },
      include: {
        journalEntry: {
          select: { entryDate: true, description: true, sourceType: true, sourceId: true },
        },
      },
      orderBy: [
        { journalEntry: { entryDate: 'asc' } },
        { journalEntry: { createdAt: 'asc' } },
        { id: 'asc' },
      ],
    });

    const debitNormal = account.type === AccountType.ASSET || account.type === AccountType.EXPENSE;
    let balanceMinor = 0;
    const entries = lines.map((line) => {
      balanceMinor += debitNormal
        ? line.debitMinor - line.creditMinor
        : line.creditMinor - line.debitMinor;
      return {
        id: line.id,
        date: line.journalEntry.entryDate.toISOString(),
        description: line.journalEntry.description,
        sourceType: line.journalEntry.sourceType,
        sourceId: line.journalEntry.sourceId,
        debitMinor: line.debitMinor,
        creditMinor: line.creditMinor,
        balanceMinor,
      };
    });
    const paginated = paginateArray(entries, page);

    return {
      account: { id: account.id, code: account.code, name: account.name, type: account.type },
      entries: Array.isArray(paginated) ? paginated : paginated.items,
      totalDebitMinor: lines.reduce((sum, line) => sum + line.debitMinor, 0),
      totalCreditMinor: lines.reduce((sum, line) => sum + line.creditMinor, 0),
      closingBalanceMinor: balanceMinor,
      pagination: Array.isArray(paginated)
        ? undefined
        : {
            total: paginated.total,
            page: paginated.page,
            limit: paginated.limit,
            pageCount: paginated.pageCount,
          },
    };
  }

  async createManualJournal(dto: CreateManualJournalDto) {
    const debitTotal = dto.lines.reduce((sum, line) => sum + line.debitMinor, 0);
    const creditTotal = dto.lines.reduce((sum, line) => sum + line.creditMinor, 0);
    if (dto.lines.some((line) =>
      (line.debitMinor === 0 && line.creditMinor === 0) ||
      (line.debitMinor > 0 && line.creditMinor > 0),
    )) {
      throw new BadRequestException('Each journal line must have either a debit or a credit amount.');
    }
    if (debitTotal !== creditTotal) {
      throw new BadRequestException('Journal debits and credits must balance.');
    }

    return this.prisma.$transaction(async (tx) => {
      const accounts = await tx.chartAccount.findMany({
        where: { id: { in: dto.lines.map((line) => line.accountId) } },
        select: { id: true, active: true },
      });
      if (accounts.length !== new Set(dto.lines.map((line) => line.accountId)).size) {
        throw new BadRequestException('Choose valid chart accounts for every journal line.');
      }
      if (accounts.some((account) => !account.active)) {
        throw new BadRequestException('Journal entries can only be posted to active accounts.');
      }

      return tx.journalEntry.create({
        data: {
          sourceType: JournalSourceType.MANUAL,
          sourceId: randomUUID(),
          entryDate: new Date(dto.entryDate),
          description: dto.description.trim(),
          lines: {
            create: dto.lines.map(({ accountId, debitMinor, creditMinor }) => ({
              accountId,
              debitMinor,
              creditMinor,
            })),
          },
        },
      });
    });
  }

  async createFundsTransfer(dto: CreateFundsTransferDto) {
    if (dto.fromAccountId === dto.toAccountId) {
      throw new BadRequestException('Choose two different accounts for the transfer.');
    }
    return this.prisma.$transaction(async (tx) => {
      await this.assertPaymentAccount(tx, dto.fromAccountId);
      await this.assertPaymentAccount(tx, dto.toAccountId);
      const totals = await tx.journalLine.aggregate({
        where: { accountId: dto.fromAccountId },
        _sum: { debitMinor: true, creditMinor: true },
      });
      const availableBalance = (totals._sum.debitMinor ?? 0) - (totals._sum.creditMinor ?? 0);
      if (dto.amountMinor > availableBalance) {
        throw new BadRequestException('Transfer amount exceeds the source account balance.');
      }
      return tx.journalEntry.create({
        data: {
          sourceType: JournalSourceType.TRANSFER,
          sourceId: randomUUID(),
          entryDate: new Date(dto.entryDate),
          description: dto.description?.trim() || 'Cash/bank transfer',
          lines: {
            create: [
              { accountId: dto.toAccountId, debitMinor: dto.amountMinor, creditMinor: 0 },
              { accountId: dto.fromAccountId, debitMinor: 0, creditMinor: dto.amountMinor },
            ],
          },
        },
      });
    });
  }

  async createOpeningBalance(dto: CreateOpeningBalanceDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertPaymentAccount(tx, dto.assetAccountId);
      const equityAccount = await tx.chartAccount.findUnique({ where: { id: dto.equityAccountId } });
      if (!equityAccount?.active || equityAccount.type !== AccountType.EQUITY) {
        throw new BadRequestException('Choose an active equity account.');
      }
      return tx.journalEntry.create({
        data: {
          sourceType: JournalSourceType.OPENING_BALANCE,
          sourceId: randomUUID(),
          entryDate: new Date(dto.entryDate),
          description: dto.description?.trim() || 'Opening balance',
          lines: {
            create: [
              { accountId: dto.assetAccountId, debitMinor: dto.amountMinor, creditMinor: 0 },
              { accountId: dto.equityAccountId, debitMinor: 0, creditMinor: dto.amountMinor },
            ],
          },
        },
      });
    });
  }

  private accountsOfType(type: AccountType, extraWhere: { isPaymentAccount?: boolean } = {}) {
    return this.prisma.chartAccount.findMany({
      where: { active: true, type, ...extraWhere },
      select: { id: true, code: true, name: true },
      orderBy: { code: 'asc' },
    });
  }

  private async assertPaymentAccount(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const account = await tx.chartAccount.findUnique({ where: { id } });
    if (!account?.active || !account.isPaymentAccount || account.type !== AccountType.ASSET) {
      throw new BadRequestException('Choose an active cash or bank account.');
    }
  }

  create(dto: CreateChartAccountDto) {
    this.validatePaymentAccount(dto.type, dto.isPaymentAccount);
    return this.prisma.chartAccount.create({
      data: {
        code: dto.code.trim(),
        name: dto.name.trim(),
        type: dto.type,
        active: dto.active ?? true,
        isPaymentAccount: dto.isPaymentAccount ?? false,
      },
    });
  }

  async update(id: string, dto: UpdateChartAccountDto) {
    const account = await this.prisma.chartAccount.findUnique({
      where: { id },
      include: { _count: { select: { journalLines: true } } },
    });
    if (!account) throw new NotFoundException('That account no longer exists.');
    if (account.isSystem) {
      throw new BadRequestException('System accounts are managed by the accounting system.');
    }

    const type = dto.type ?? account.type;
    const isPaymentAccount = dto.isPaymentAccount ?? account.isPaymentAccount;
    this.validatePaymentAccount(type, isPaymentAccount);
    if (account._count.journalLines > 0 && type !== account.type) {
      throw new BadRequestException('An account with posted entries cannot change type.');
    }

    return this.prisma.chartAccount.update({
      where: { id },
      data: {
        ...(dto.code !== undefined ? { code: dto.code.trim() } : {}),
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.active !== undefined ? { active: dto.active } : {}),
        ...(dto.isPaymentAccount !== undefined ? { isPaymentAccount: dto.isPaymentAccount } : {}),
      },
    });
  }

  private validatePaymentAccount(type: AccountType, isPaymentAccount?: boolean): void {
    if (isPaymentAccount && type !== AccountType.ASSET) {
      throw new BadRequestException('Only asset accounts can be used to pay expenses.');
    }
  }
}
