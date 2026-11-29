import { Module } from '@nestjs/common';
import { AccountingController, AdminCatalogController, AdminExpensesController, AdminInvoicesController, LedgerController } from './invoices.controller';
import { AccountingService } from './accounting.service';
import { LedgerService } from './ledger.service';
import { CatalogService, ExpensesService, InvoicesService } from './invoices.service';

@Module({
  providers: [InvoicesService, ExpensesService, AccountingService, CatalogService, LedgerService],
  controllers: [AdminInvoicesController, AdminExpensesController, AccountingController, AdminCatalogController, LedgerController],
})
export class InvoicesModule {}
