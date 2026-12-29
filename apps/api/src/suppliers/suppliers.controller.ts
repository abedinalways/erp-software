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
import { PERMISSIONS, type SupplierStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateSupplierDto, UpdateSupplierDto } from './dto/supplier.dto';
import { SuppliersService } from './suppliers.service';

@ApiTags('Suppliers')
@ApiBearerAuth()
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
  @ApiOperation({ summary: 'List paginated suppliers' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: SupplierStatus,
  ) {
    return this.suppliersService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search,
      status,
    });
  }

  @Post()
  @RequirePermissions(PERMISSIONS.SUPPLIERS_CREATE)
  @Auditable('Supplier', 'SUPPLIER_CREATE')
  @ApiOperation({ summary: 'Create a supplier profile' })
  create(@Body() dto: CreateSupplierDto) {
    return this.suppliersService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SUPPLIERS_EDIT)
  @Auditable('Supplier', 'SUPPLIER_UPDATE')
  @ApiOperation({ summary: 'Update a supplier profile or status' })
  update(@Param('id') id: string, @Body() dto: UpdateSupplierDto) {
    return this.suppliersService.update(id, dto);
  }
}
