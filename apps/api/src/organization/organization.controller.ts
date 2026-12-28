import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationService } from './organization.service';

@ApiTags('Organization Settings')
@ApiBearerAuth()
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  @ApiOperation({ summary: 'Get organization profile and document defaults' })
  getProfile() {
    return this.organizationService.getProfile();
  }

  @Patch()
  @RequirePermissions(PERMISSIONS.SETTINGS_MANAGE)
  @Auditable('Organization', 'ORGANIZATION_UPDATE')
  @ApiOperation({ summary: 'Update organization letterhead, addresses, and prefixes' })
  updateProfile(@Body() dto: UpdateOrganizationDto) {
    return this.organizationService.updateProfile(dto);
  }
}
