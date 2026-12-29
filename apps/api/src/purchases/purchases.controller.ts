import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  PERMISSIONS,
  type PurchaseKind,
  type PurchaseStatus,
} from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  CreatePurchaseOrderDto,
  ReceivePurchaseDto,
} from './dto/purchase.dto';
import { PurchasesService } from './purchases.service';

@ApiTags('Purchases & GRN')
@ApiBearerAuth()
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.PURCHASE_VIEW)
  @ApiOperation({ summary: 'List paginated currency-explicit purchase orders' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('kind') kind?: PurchaseKind,
    @Query('status') status?: PurchaseStatus,
  ) {
    return this.purchasesService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      kind,
      status,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.PURCHASE_CREATE)
  @Auditable('PurchaseOrder', 'PURCHASE_ORDER_CREATE')
  @ApiOperation({ summary: 'Create a raw material or finished item purchase order' })
  create(
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.purchasesService.create(dto, actor.userId);
  }

  @Post(':id/receive')
  @RequirePermissions(PERMISSIONS.PURCHASE_RECEIVE)
  @Auditable('GoodsReceipt', 'PURCHASE_GRN_RECEIVE')
  @ApiOperation({ summary: 'Receive goods (GRN) and atomically update color/lot stock' })
  receiveGoods(
    @Param('id') id: string,
    @Body() dto: ReceivePurchaseDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.purchasesService.receiveGoods(id, dto, actor.userId);
  }
}
