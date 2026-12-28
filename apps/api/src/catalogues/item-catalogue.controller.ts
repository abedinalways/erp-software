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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  CreateItemCatalogueDto,
  UpdateItemCatalogueDto,
} from './dto/item-catalogue.dto';
import { ItemCatalogueService } from './item-catalogue.service';

@ApiTags('Item Catalogue')
@ApiBearerAuth()
@Controller('item-catalogue')
export class ItemCatalogueController {
  constructor(private readonly itemCatalogueService: ItemCatalogueService) {}

  @Get()
  @ApiOperation({ summary: 'List paginated garment trim items from catalogue' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.itemCatalogueService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemCatalogue', 'ITEM_CATALOGUE_CREATE')
  @ApiOperation({ summary: 'Create a trim item catalogue entry' })
  create(@Body() dto: CreateItemCatalogueDto) {
    return this.itemCatalogueService.create(dto);
  }

  @Post('load-standard')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemCatalogue', 'ITEM_CATALOGUE_LOAD_STANDARD')
  @ApiOperation({ summary: 'Seed standard Bangladesh garment trim items' })
  loadStandard() {
    return this.itemCatalogueService.loadStandardTrims();
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemCatalogue', 'ITEM_CATALOGUE_UPDATE')
  @ApiOperation({ summary: 'Update a trim item catalogue entry' })
  update(@Param('id') id: string, @Body() dto: UpdateItemCatalogueDto) {
    return this.itemCatalogueService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemCatalogue', 'ITEM_CATALOGUE_DELETE')
  @ApiOperation({ summary: 'Soft delete a trim item catalogue entry' })
  remove(@Param('id') id: string) {
    return this.itemCatalogueService.remove(id);
  }
}
