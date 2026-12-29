import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type BillStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  CreateSupplierBillDto,
  RecordSupplierPaymentDto,
} from './dto/supplier-bills.dto';
import { SupplierBillsService } from './supplier-bills.service';

@ApiTags('Supplier Bills')
@ApiBearerAuth()
@Controller('supplier-bills')
export class SupplierBillsController {
  constructor(private readonly supplierBillsService: SupplierBillsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SUPPLIER_BILLS_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: BillStatus,
    @Query('supplierId') supplierId?: string,
    @Query('search') search?: string,
  ) {
    return this.supplierBillsService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      supplierId,
      search,
    });
  }

  @Get('unbilled-grns')
  @RequirePermissions(PERMISSIONS.SUPPLIER_BILLS_VIEW)
  listUnbilledGrns(@Query('supplierId') supplierId?: string) {
    return this.supplierBillsService.listUnbilledGrns(supplierId);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SUPPLIER_BILLS_CREATE)
  @Auditable('SupplierBill', 'SUPPLIER_BILL_CREATED')
  create(
    @Body() dto: CreateSupplierBillDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.supplierBillsService.create(dto, actor.userId);
  }

  @Post(':id/payments')
  @RequirePermissions(PERMISSIONS.SUPPLIER_BILLS_PAYMENT_RECORD)
  @Auditable('SupplierBillPayment', 'SUPPLIER_BILL_PAYMENT_RECORDED')
  recordPayment(
    @Param('id') id: string,
    @Body() dto: RecordSupplierPaymentDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.supplierBillsService.recordPayment(id, dto, actor.userId);
  }

  @Patch(':id/cancel')
  @RequirePermissions(PERMISSIONS.SUPPLIER_BILLS_DELETE)
  @Auditable('SupplierBill', 'SUPPLIER_BILL_CANCELLED')
  cancel(@Param('id') id: string) {
    return this.supplierBillsService.cancel(id);
  }
}
