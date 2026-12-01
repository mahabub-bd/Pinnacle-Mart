import { Module } from '@nestjs/common';
import { AccountingController, AdminCatalogController, AdminExpensesController, AdminInvoicesController, LedgerController } from './invoices.controller';
import { AccountingService } from './accounting.service';
import { LedgerService } from './ledger.service';
import { CatalogService, ExpensesService, InvoicesService } from './invoices.service';
import { JournalPostingService } from './journal-posting.service';
import { ChartOfAccountsController } from './chart-of-accounts.controller';
import { ChartOfAccountsService } from './chart-of-accounts.service';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';

@Module({
  providers: [
    InvoicesService,
    ExpensesService,
    AccountingService,
    CatalogService,
    LedgerService,
    JournalPostingService,
    ChartOfAccountsService,
    VendorsService,
  ],
  controllers: [
    AdminInvoicesController,
    AdminExpensesController,
    AccountingController,
    AdminCatalogController,
    LedgerController,
    ChartOfAccountsController,
    VendorsController,
  ],
  exports: [ChartOfAccountsService],
})
export class InvoicesModule {}
