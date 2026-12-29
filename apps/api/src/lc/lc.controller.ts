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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type LcStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import {
  AddLcAmendmentDto,
  CreateLcDto,
  UpdateLcStageDto,
} from './dto/lc.dto';
import { LcService } from './lc.service';

@ApiTags('Commercial L/C')
@ApiBearerAuth()
@Controller('lc')
export class LcController {
  constructor(private readonly lcService: LcService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.LC_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: LcStatus,
    @Query('companyId') companyId?: string,
    @Query('search') search?: string,
  ) {
    return this.lcService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      companyId,
      search,
    });
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.LC_VIEW)
  findById(@Param('id') id: string) {
    return this.lcService.findById(id);
  }

  @Get(':id/negotiation-pack')
  @RequirePermissions(PERMISSIONS.LC_VIEW)
  getNegotiationPack(@Param('id') id: string) {
    return this.lcService.getNegotiationPack(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.LC_CREATE)
  @Auditable('LetterOfCredit', 'LC_CREATED')
  create(
    @Body() dto: CreateLcDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.lcService.create(dto, actor.userId);
  }

  @Patch(':id/stage')
  @RequirePermissions(PERMISSIONS.LC_EDIT)
  @Auditable('LetterOfCredit', 'LC_STAGE_UPDATED')
  updateStage(@Param('id') id: string, @Body() dto: UpdateLcStageDto) {
    return this.lcService.updateStage(id, dto);
  }

  @Post(':id/amendments')
  @RequirePermissions(PERMISSIONS.LC_EDIT)
  @Auditable('LcAmendment', 'LC_AMENDED')
  addAmendment(
    @Param('id') id: string,
    @Body() dto: AddLcAmendmentDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.lcService.addAmendment(id, dto, actor.userId);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.LC_DELETE)
  @Auditable('LetterOfCredit', 'LC_DELETED')
  delete(@Param('id') id: string) {
    return this.lcService.delete(id);
  }
}
