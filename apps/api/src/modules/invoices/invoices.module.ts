import { Module } from '@nestjs/common';
import { AccountingController, AdminCatalogController, AdminExpensesController, AdminInvoicesController, LedgerController } from './invoices.controller';
import { AccountingService } from './accounting.service';
import { LedgerService } from './ledger.service';
import { CatalogService, ExpensesService, InvoicesService } from './invoices.service';
import { JournalPostingService } from './journal-posting.service';
import { ChartOfAccountsController } from './chart-of-accounts.controller';
import { ChartOfAccountsService } from './chart-of-accounts.service';

@Module({
  providers: [
    InvoicesService,
    ExpensesService,
    AccountingService,
    CatalogService,
    LedgerService,
    JournalPostingService,
    ChartOfAccountsService,
  ],
  controllers: [
    AdminInvoicesController,
    AdminExpensesController,
    AccountingController,
    AdminCatalogController,
    LedgerController,
    ChartOfAccountsController,
  ],
  exports: [ChartOfAccountsService],
})
export class InvoicesModule {}
