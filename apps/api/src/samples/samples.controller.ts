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
import { PERMISSIONS, type SampleStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateSampleDto, UpdateSampleDto } from './dto/sample.dto';
import { SamplesService } from './samples.service';

@ApiTags('Samples & Costing')
@ApiBearerAuth()
@Controller('samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.SAMPLES_VIEW)
  @ApiOperation({ summary: 'List paginated sample requests and costing records' })
  list(
    @CurrentUser() actor: AuthenticatedRequestUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: SampleStatus,
    @Query('companyId') companyId?: string,
  ) {
    return this.samplesService.list(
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

  @Post()
  @RequirePermissions(PERMISSIONS.SAMPLES_CREATE)
  @Auditable('SampleRequest', 'SAMPLE_CREATE')
  @ApiOperation({ summary: 'Create a sample development and costing sheet' })
  create(
    @Body() dto: CreateSampleDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.samplesService.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.SAMPLES_EDIT)
  @Auditable('SampleRequest', 'SAMPLE_UPDATE')
  @ApiOperation({ summary: 'Update sample status, specifications, or costing' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSampleDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.samplesService.update(id, dto, actor);
  }
}
