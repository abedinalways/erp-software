import {
  Body,
  Controller,
  Delete,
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
import { BillsService } from './bills.service';
import {
  CreateBuyerBillDto,
  RecordBillPaymentDto,
} from './dto/bills.dto';

@ApiTags('Buyer Bills')
@ApiBearerAuth()
@Controller('bills')
export class BillsController {
  constructor(private readonly billsService: BillsService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.BILLS_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: BillStatus,
    @Query('companyId') companyId?: string,
    @Query('lcId') lcId?: string,
    @Query('search') search?: string,
  ) {
    return this.billsService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      companyId,
      lcId,
      search,
    });
  }

  @Get('unbilled-challans')
  @RequirePermissions(PERMISSIONS.BILLS_VIEW)
  listUnbilledChallans(@Query('companyId') companyId?: string) {
    return this.billsService.listUnbilledChallans(companyId);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.BILLS_VIEW)
  findById(@Param('id') id: string) {
    return this.billsService.findById(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.BILLS_CREATE)
  @Auditable('BuyerBill', 'BUYER_BILL_CREATED')
  create(
    @Body() dto: CreateBuyerBillDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.billsService.create(dto, actor.userId);
  }

  @Post(':id/payments')
  @RequirePermissions(PERMISSIONS.BILLS_PAYMENT_RECORD)
  @Auditable('BuyerBillPayment', 'BUYER_BILL_PAYMENT_RECORDED')
  recordPayment(
    @Param('id') id: string,
    @Body() dto: RecordBillPaymentDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.billsService.recordPayment(id, dto, actor.userId);
  }

  @Delete(':id/payments/:paymentId')
  @RequirePermissions(PERMISSIONS.BILLS_PAYMENT_REMOVE)
  @Auditable('BuyerBillPayment', 'BUYER_BILL_PAYMENT_REMOVED')
  removePayment(
    @Param('id') id: string,
    @Param('paymentId') paymentId: string,
  ) {
    return this.billsService.removePayment(id, paymentId);
  }

  @Patch(':id/cancel')
  @RequirePermissions(PERMISSIONS.BILLS_DELETE)
  @Auditable('BuyerBill', 'BUYER_BILL_CANCELLED')
  cancel(@Param('id') id: string) {
    return this.billsService.cancel(id);
  }
}
