import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type OrderStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateOrderDto, OrderTransitionDto } from './dto/order.dto';
import { OrdersService } from './orders.service';

@ApiTags('Sales Orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.ORDERS_VIEW)
  @ApiOperation({ summary: 'List paginated sales orders with grouped UOM summaries' })
  list(
    @CurrentUser() actor: AuthenticatedRequestUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: OrderStatus,
    @Query('companyId') companyId?: string,
  ) {
    return this.ordersService.list(
      {
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search,
        status,
        companyId,
      },
      actor,
    );
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.ORDERS_VIEW)
  @ApiOperation({ summary: 'Get sales order details, line items, and status history' })
  findById(
    @Param('id') id: string,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.ordersService.findById(id, actor);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.ORDERS_CREATE)
  @Auditable('SalesOrder', 'ORDER_CREATE')
  @ApiOperation({ summary: 'Create a sales order as draft or submit for approval' })
  create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.ordersService.create(dto, actor);
  }

  @Patch(':id/status')
  @RequirePermissions(PERMISSIONS.ORDERS_VIEW)
  @Auditable('SalesOrder', 'ORDER_STATUS_CHANGE')
  @ApiOperation({ summary: 'Submit, approve, reject, or cancel a sales order' })
  transitionStatus(
    @Param('id') id: string,
    @Body() dto: OrderTransitionDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.ordersService.transitionStatus(id, dto, actor);
  }
}
