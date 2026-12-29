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
import {
  PERMISSIONS,
  type OrderProcessingStage,
} from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  AllocateInventoryDto,
  RouteToProductionDto,
  RouteToPurchaseDto,
} from './dto/processing.dto';
import { ProcessingService } from './processing.service';

@ApiTags('Order Processing')
@ApiBearerAuth()
@Controller('processing')
export class ProcessingController {
  constructor(private readonly processingService: ProcessingService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.PROCESSING_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('stage') stage?: OrderProcessingStage,
    @Query('search') search?: string,
  ) {
    return this.processingService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      stage,
      search,
    });
  }

  @Post(':itemId/production')
  @RequirePermissions(PERMISSIONS.PROCESSING_ROUTE)
  @Auditable('SalesOrderItem', 'ROUTED_TO_PRODUCTION')
  routeToProduction(
    @Param('itemId') itemId: string,
    @Body() dto: RouteToProductionDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.processingService.routeToProduction(itemId, dto, actor.userId);
  }

  @Post(':itemId/purchase')
  @RequirePermissions(PERMISSIONS.PROCESSING_ROUTE)
  @Auditable('SalesOrderItem', 'ROUTED_TO_PURCHASE')
  routeToPurchase(
    @Param('itemId') itemId: string,
    @Body() dto: RouteToPurchaseDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.processingService.routeToPurchase(itemId, dto, actor.userId);
  }

  @Post(':itemId/allocate-stock')
  @RequirePermissions(PERMISSIONS.PROCESSING_ROUTE)
  @Auditable('SalesOrderItem', 'ALLOCATED_FROM_INVENTORY')
  allocateFromInventory(
    @Param('itemId') itemId: string,
    @Body() dto: AllocateInventoryDto,
  ) {
    return this.processingService.allocateFromInventory(itemId, dto);
  }

  @Patch('orders/:orderId/complete')
  @RequirePermissions(PERMISSIONS.PROCESSING_COMPLETE)
  @Auditable('SalesOrder', 'ORDER_COMPLETED')
  completeOrder(
    @Param('orderId') orderId: string,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.processingService.completeOrder(orderId, actor.userId);
  }
}
