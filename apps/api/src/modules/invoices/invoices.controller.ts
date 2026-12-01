import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { AccountingService } from './accounting.service';
import type { AccountingSummary } from './accounting.service';
import { LedgerService } from './ledger.service';
import { CatalogService, ExpensesService, InvoicesService } from './invoices.service';
import {
  CreateExpenseDto,
  CreateInvoiceDto,
  CreatePaymentDto,
  UpdateCatalogItemDto,
  UpdateExpenseDto,
  UpdateInvoiceDto,
  UpsertCatalogItemDto,
} from './dto';

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/invoices')
export class AdminInvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get()
  @ApiOperation({ summary: 'List invoices with computed totals (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.invoices.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create an invoice (admin)' })
  create(@Body() dto: CreateInvoiceDto) {
    return this.invoices.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one invoice (admin)' })
  findOne(@Param('id') id: string) {
    return this.invoices.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an invoice/payment update (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateInvoiceDto) {
    return this.invoices.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an invoice (admin)' })
  remove(@Param('id') id: string) {
    return this.invoices.remove(id);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Record a payment (admin)' })
  addPayment(@Param('id') id: string, @Body() dto: CreatePaymentDto) {
    return this.invoices.addPayment(id, dto);
  }

  @Delete(':id/payments/:paymentId')
  @ApiOperation({ summary: 'Remove a payment (admin)' })
  removePayment(@Param('id') id: string, @Param('paymentId') paymentId: string) {
    return this.invoices.removePayment(id, paymentId);
  }
}

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/expenses')
export class AdminExpensesController {
  constructor(private readonly expenses: ExpensesService) {}

  @Get()
  @ApiOperation({ summary: 'List expenses (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.expenses.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create an expense (admin)' })
  create(@Body() dto: CreateExpenseDto) {
    return this.expenses.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an expense (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateExpenseDto) {
    return this.expenses.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an expense (admin)' })
  remove(@Param('id') id: string) {
    return this.expenses.remove(id);
  }
}

@Controller('admin/accounting')
export class AccountingController {
  constructor(private readonly accounting: AccountingService) {}

  @Get('summary')
  @ApiOperation({ summary: 'P/L, receivables and monthly income vs expense (admin)' })
  summary(): Promise<AccountingSummary> {
    return this.accounting.summary();
  }
}

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'List catalog items (admin)' })
  findAll(@Query() query: AdminListQuery) {
    return this.catalog.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a catalog item (admin)' })
  create(@Body() dto: UpsertCatalogItemDto) {
    return this.catalog.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a catalog item (admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateCatalogItemDto) {
    return this.catalog.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a catalog item (admin)' })
  remove(@Param('id') id: string) {
    return this.catalog.remove(id);
  }
}

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/ledger')
export class LedgerController {
  constructor(private readonly ledger: LedgerService) {}

  @Get('account')
  @ApiOperation({ summary: 'Account ledger: money in and out with running balance (admin)' })
  account(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
  ) {
    return this.ledger.accountLedger(from, to, page);
  }

  @Get('client')
  @ApiOperation({ summary: 'Client ledger: invoiced vs collected per client (admin)' })
  client(@Query('page') page?: string) {
    return this.ledger.clientLedger(page);
  }

  @Get('expense')
  @ApiOperation({ summary: 'Expense ledger: chronological register with running total (admin)' })
  expense(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
  ) {
    return this.ledger.expenseLedger(from, to, page);
  }

  @Get('catalog')
  @ApiOperation({ summary: 'Catalog ledger: item-wise sales, cost and margin (admin)' })
  catalog(@Query('page') page?: string) {
    return this.ledger.catalogLedger(page);
  }

  @Get('vendor/:vendorId')
  @ApiOperation({ summary: 'Vendor ledger: expenses by vendor and date range (admin)' })
  vendor(
    @Param('vendorId') vendorId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
  ) {
    return this.ledger.vendorLedger(vendorId, from, to, page);
  }
}
