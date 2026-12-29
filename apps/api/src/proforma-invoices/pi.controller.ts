import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreatePiDto } from './dto/pi.dto';
import { ProformaInvoicesService } from './pi.service';

@ApiTags('Proforma Invoices')
@ApiBearerAuth()
@Controller('pi')
export class ProformaInvoicesController {
  constructor(private readonly piService: ProformaInvoicesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.PI_VIEW)
  @ApiOperation({ summary: 'List paginated consolidated Proforma Invoices' })
  list(
    @CurrentUser() actor: AuthenticatedRequestUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('companyId') companyId?: string,
  ) {
    return this.piService.list(
      {
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search,
        companyId,
      },
      actor,
    );
  }

  @Get('statement')
  @RequirePermissions(PERMISSIONS.PI_VIEW)
  @ApiOperation({ summary: 'Commercial PI statement tracking PI -> LC -> Delivered -> Billed -> Paid' })
  getStatement() {
    return this.piService.getStatement();
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.PI_VIEW)
  @ApiOperation({ summary: 'Get consolidated Proforma Invoice with all linked order items' })
  findById(@Param('id') id: string) {
    return this.piService.findById(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.PI_CREATE)
  @Auditable('ProformaInvoice', 'PI_CREATE')
  @ApiOperation({ summary: 'Create a single or multi-order consolidated Proforma Invoice' })
  create(
    @Body() dto: CreatePiDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.piService.create(dto, actor);
  }
}
