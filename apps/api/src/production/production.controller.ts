import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type ProductionStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  ConsumeProductionRmDto,
  CreateProductionOrderDto,
  RecordProductionOutputDto,
} from './dto/production.dto';
import { ProductionService } from './production.service';

@ApiTags('Production & QC')
@ApiBearerAuth()
@Controller('production')
export class ProductionController {
  constructor(private readonly productionService: ProductionService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.PRODUCTION_VIEW)
  @ApiOperation({ summary: 'List paginated production job cards' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: ProductionStatus,
    @Query('department') department?: string,
  ) {
    return this.productionService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      status,
      department,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.PRODUCTION_RUN)
  @Auditable('ProductionOrder', 'PRODUCTION_CREATE')
  @ApiOperation({ summary: 'Create an order-linked or make-to-stock production job' })
  create(
    @Body() dto: CreateProductionOrderDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.productionService.create(dto, actor.userId);
  }

  @Post(':id/consume-rm')
  @RequirePermissions(PERMISSIONS.PRODUCTION_RUN)
  @Auditable('ProductionRmConsumption', 'PRODUCTION_RM_CONSUME')
  @ApiOperation({ summary: 'Issue raw material from a specific color/dye lot to a production job' })
  consumeRm(
    @Param('id') id: string,
    @Body() dto: ConsumeProductionRmDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.productionService.consumeRm(id, dto, actor.userId);
  }

  @Post(':id/output')
  @RequirePermissions(PERMISSIONS.PRODUCTION_RUN)
  @Auditable('ProductionOrder', 'PRODUCTION_OUTPUT_QC')
  @ApiOperation({ summary: 'Record daily QC good output and rejections for a job' })
  recordOutput(
    @Param('id') id: string,
    @Body() dto: RecordProductionOutputDto,
  ) {
    return this.productionService.recordOutput(id, dto);
  }
}
