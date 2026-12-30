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
import { PERMISSIONS, type DeliveryStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { DeliveryService } from './delivery.service';
import {
  CreateDeliveryChallanDto,
  MarkChallanDeliveredDto,
} from './dto/delivery.dto';

@ApiTags('Delivery & Gate Pass')
@ApiBearerAuth()
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Get('challans')
  @RequirePermissions(PERMISSIONS.DELIVERY_VIEW)
  @ApiOperation({ summary: 'List paginated delivery challans and gate passes' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: DeliveryStatus,
    @Query('search') search?: string,
  ) {
    return this.deliveryService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      search,
    });
  }

  @Get('challans/:id')
  @RequirePermissions(PERMISSIONS.DELIVERY_VIEW)
  @ApiOperation({ summary: 'Get delivery challan and gate pass details' })
  findById(@Param('id') id: string) {
    return this.deliveryService.findById(id);
  }

  @Post('challans')
  @RequirePermissions(PERMISSIONS.DELIVERY_CHALLAN_CREATE)
  @Auditable('DeliveryChallan', 'DELIVERY_CHALLAN_CREATE')
  @ApiOperation({ summary: 'Create delivery challan & gate pass against order items' })
  create(
    @Body() dto: CreateDeliveryChallanDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.deliveryService.create(dto, actor.userId);
  }

  @Patch('challans/:id/delivered')
  @RequirePermissions(PERMISSIONS.DELIVERY_MARK_RECEIVED)
  @Auditable('DeliveryChallan', 'DELIVERY_MARK_RECEIVED')
  @ApiOperation({ summary: 'Mark delivery challan received by buyer factory' })
  markDelivered(
    @Param('id') id: string,
    @Body() dto?: MarkChallanDeliveredDto,
  ) {
    return this.deliveryService.markDelivered(id, dto);
  }
}
