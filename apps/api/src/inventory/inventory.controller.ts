import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  CreateWastageDto,
  FinishedStockAdjustDto,
  RmStockAdjustDto,
  SellWastageDto,
} from './dto/inventory.dto';
import { InventoryService } from './inventory.service';

@ApiTags('Inventory & Wastage')
@ApiBearerAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('raw-materials')
  @RequirePermissions(PERMISSIONS.RAW_MATERIALS_VIEW)
  @ApiOperation({ summary: 'List color/shade and dye-lot tracked raw material stock' })
  listRmLots(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.inventoryService.listRmLots({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Post('raw-materials/adjust')
  @RequirePermissions(PERMISSIONS.RAW_MATERIALS_STOCK_IO)
  @Auditable('RawMaterialLot', 'RM_STOCK_ADJUST')
  @ApiOperation({ summary: 'Stock in or issue out raw material by color and dye lot' })
  adjustRmStock(
    @Body() dto: RmStockAdjustDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.inventoryService.adjustRmStock(dto, actor.userId);
  }

  @Get('finished-goods')
  @RequirePermissions(PERMISSIONS.INVENTORY_VIEW)
  @ApiOperation({ summary: 'List finished goods inventory stock' })
  listFinishedGoods(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.inventoryService.listFinishedStock({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Post('finished-goods/adjust')
  @RequirePermissions(PERMISSIONS.INVENTORY_ADJUST)
  @Auditable('FinishedGoodsStock', 'FINISHED_STOCK_ADJUST')
  @ApiOperation({ summary: 'Add opening stock or adjust finished goods balance' })
  adjustFinishedStock(@Body() dto: FinishedStockAdjustDto) {
    return this.inventoryService.adjustFinishedStock(dto);
  }

  @Get('wastage')
  @RequirePermissions(PERMISSIONS.WASTAGE_VIEW)
  @ApiOperation({ summary: 'List wastage stock available for scrap sales' })
  listWastage() {
    return this.inventoryService.listWastage();
  }

  @Post('wastage')
  @RequirePermissions(PERMISSIONS.WASTAGE_ADD)
  @Auditable('WastageEntry', 'WASTAGE_ADD')
  @ApiOperation({ summary: 'Record new wastage stock' })
  addWastage(@Body() dto: CreateWastageDto) {
    return this.inventoryService.addWastage(dto);
  }

  @Post('wastage/:id/sell')
  @RequirePermissions(PERMISSIONS.WASTAGE_SELL)
  @Auditable('WastageEntry', 'WASTAGE_SELL')
  @ApiOperation({ summary: 'Record a scrap/jhut sale and deduct wastage stock' })
  sellWastage(@Param('id') id: string, @Body() dto: SellWastageDto) {
    return this.inventoryService.sellWastage(id, dto);
  }
}
