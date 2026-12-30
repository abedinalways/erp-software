import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AccountsModule } from './accounts/accounts.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { BankingModule } from './banking/banking.module';
import { BillsModule } from './bills/bills.module';
import { BuyingHousesModule } from './buying-houses/buying-houses.module';
import { CataloguesModule } from './catalogues/catalogues.module';
import { CompaniesModule } from './companies/companies.module';
import { validateEnv } from './config/env.validation';
import { DashboardModule } from './dashboard/dashboard.module';
import { DeliveryModule } from './delivery/delivery.module';
import { EmployeesModule } from './employees/employees.module';
import { ExpensesModule } from './expenses/expenses.module';
import { HealthModule } from './health/health.module';
import { InventoryModule } from './inventory/inventory.module';
import { LcModule } from './lc/lc.module';
import { ManufacturingModule } from './manufacturing/manufacturing.module';
import { OrdersModule } from './orders/orders.module';
import { OrganizationModule } from './organization/organization.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProcessingModule } from './processing/processing.module';
import { ProductionModule } from './production/production.module';
import { ProformaInvoicesModule } from './proforma-invoices/pi.module';
import { PurchasesModule } from './purchases/purchases.module';
import { RedisModule } from './redis/redis.module';
import { ReportsModule } from './reports/reports.module';
import { SamplesModule } from './samples/samples.module';
import { SupplierBillsModule } from './supplier-bills/supplier-bills.module';
import { SuppliersModule } from './suppliers/suppliers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    PrismaModule,
    RedisModule,
    AuditModule,
    AuthModule,
    OrganizationModule,
    EmployeesModule,
    CataloguesModule,
    CompaniesModule,
    BuyingHousesModule,
    SamplesModule,
    OrdersModule,
    ProformaInvoicesModule,
    ProcessingModule,
    SuppliersModule,
    InventoryModule,
    PurchasesModule,
    ProductionModule,
    DeliveryModule,
    ManufacturingModule,
    BankingModule,
    LcModule,
    BillsModule,
    AccountsModule,
    SupplierBillsModule,
    ExpensesModule,
    ReportsModule,
    DashboardModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
