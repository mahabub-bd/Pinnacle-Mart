import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/roles.decorator';
import type { AdminListQuery } from '../../common/pagination';
import { ChartOfAccountsService } from './chart-of-accounts.service';
import { CreateChartAccountDto, CreateFundsTransferDto, CreateOpeningBalanceDto, UpdateChartAccountDto } from './chart-of-accounts.dto';

@ApiTags('accounting')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.EDITOR)
@Controller('admin/accounts')
export class ChartOfAccountsController {
  constructor(private readonly accounts: ChartOfAccountsService) {}

  @Get()
  @ApiOperation({ summary: 'List accounts with current balances' })
  findAll(@Query() query: AdminListQuery) {
    return this.accounts.findAll(query);
  }

  @Get('payment-accounts')
  @ApiOperation({ summary: 'List active cash and bank accounts for payments and expenses' })
  paymentAccounts() {
    return this.accounts.paymentAccounts();
  }

  @Get('expense-accounts')
  @ApiOperation({ summary: 'List active expense accounts' })
  expenseAccounts() {
    return this.accounts.expenseAccounts();
  }

  @Get('revenue-accounts')
  @ApiOperation({ summary: 'List active revenue accounts' })
  revenueAccounts() {
    return this.accounts.revenueAccounts();
  }

  @Get('discount-accounts')
  @ApiOperation({ summary: 'List active revenue accounts available for invoice discounts' })
  discountAccounts() {
    return this.accounts.discountAccounts();
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer funds between cash and bank accounts' })
  transfer(@Body() dto: CreateFundsTransferDto) {
    return this.accounts.createFundsTransfer(dto);
  }

  @Post('opening-balance')
  @ApiOperation({ summary: 'Post an opening cash/bank balance against equity' })
  openingBalance(@Body() dto: CreateOpeningBalanceDto) {
    return this.accounts.createOpeningBalance(dto);
  }

  @Post()
  @ApiOperation({ summary: 'Create a chart account' })
  create(@Body() dto: CreateChartAccountDto) {
    return this.accounts.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a chart account' })
  update(@Param('id') id: string, @Body() dto: UpdateChartAccountDto) {
    return this.accounts.update(id, dto);
  }
}
