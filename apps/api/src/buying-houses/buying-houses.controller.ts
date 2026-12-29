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
import { PERMISSIONS, type CompanyStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { BuyingHousesService } from './buying-houses.service';
import {
  CreateBuyingHouseDto,
  UpdateBuyingHouseDto,
} from './dto/buying-houses.dto';

@ApiTags('Buying Houses')
@ApiBearerAuth()
@Controller('buying-houses')
export class BuyingHousesController {
  constructor(private readonly buyingHousesService: BuyingHousesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.COMPANIES_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: CompanyStatus,
    @Query('search') search?: string,
  ) {
    return this.buyingHousesService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      search,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.COMPANIES_CREATE)
  @Auditable('BuyingHouse', 'BUYING_HOUSE_CREATED')
  create(@Body() dto: CreateBuyingHouseDto) {
    return this.buyingHousesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.COMPANIES_EDIT)
  @Auditable('BuyingHouse', 'BUYING_HOUSE_UPDATED')
  update(@Param('id') id: string, @Body() dto: UpdateBuyingHouseDto) {
    return this.buyingHousesService.update(id, dto);
  }
}
