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
  CreateRmCatalogueDto,
  UpdateRmCatalogueDto,
} from './dto/rm-catalogue.dto';
import { RmCatalogueService } from './rm-catalogue.service';

@ApiTags('Raw Material Catalogue')
@ApiBearerAuth()
@Controller('rm-catalogue')
export class RmCatalogueController {
  constructor(private readonly rmCatalogueService: RmCatalogueService) {}

  @Get()
  @ApiOperation({ summary: 'List paginated raw material definitions' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.rmCatalogueService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('RawMaterialCatalogue', 'RM_CATALOGUE_CREATE')
  @ApiOperation({ summary: 'Create a raw material definition' })
  create(@Body() dto: CreateRmCatalogueDto) {
    return this.rmCatalogueService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('RawMaterialCatalogue', 'RM_CATALOGUE_UPDATE')
  @ApiOperation({ summary: 'Update a raw material definition' })
  update(@Param('id') id: string, @Body() dto: UpdateRmCatalogueDto) {
    return this.rmCatalogueService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('RawMaterialCatalogue', 'RM_CATALOGUE_DELETE')
  @ApiOperation({ summary: 'Soft delete a raw material definition' })
  remove(@Param('id') id: string) {
    return this.rmCatalogueService.remove(id);
  }
}
