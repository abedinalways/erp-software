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
import { PERMISSIONS, type CompanyStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CompaniesService } from './companies.service';
import {
  CreateCompanyContactDto,
  CreateCompanyDto,
  UpdateCompanyDto,
} from './dto/company.dto';

@ApiTags('Companies & Contacts')
@ApiBearerAuth()
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.COMPANIES_VIEW)
  @ApiOperation({ summary: 'List paginated buyer companies' })
  list(
    @CurrentUser() actor: AuthenticatedRequestUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('status') status?: CompanyStatus,
  ) {
    return this.companiesService.list(
      {
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search,
        status,
      },
      actor,
    );
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.COMPANIES_VIEW)
  @ApiOperation({ summary: 'Get buyer company profile and contacts' })
  findById(
    @Param('id') id: string,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.companiesService.findById(id, actor);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.COMPANIES_CREATE)
  @Auditable('Company', 'COMPANY_CREATE')
  @ApiOperation({ summary: 'Create a buyer company with primary merchandiser contact' })
  create(
    @Body() dto: CreateCompanyDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.companiesService.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions(PERMISSIONS.COMPANIES_EDIT)
  @Auditable('Company', 'COMPANY_UPDATE')
  @ApiOperation({ summary: 'Update buyer company details, credit limit, or status' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCompanyDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.companiesService.update(id, dto, actor);
  }

  @Post(':id/contacts')
  @RequirePermissions(PERMISSIONS.COMPANIES_EDIT)
  @Auditable('CompanyContact', 'COMPANY_CONTACT_ADD')
  @ApiOperation({ summary: 'Add a merchandiser contact to a buyer company' })
  addContact(
    @Param('id') id: string,
    @Body() dto: CreateCompanyContactDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.companiesService.addContact(id, dto, actor);
  }

  @Delete(':id/contacts/:contactId')
  @RequirePermissions(PERMISSIONS.COMPANIES_EDIT)
  @Auditable('CompanyContact', 'COMPANY_CONTACT_REMOVE')
  @ApiOperation({ summary: 'Remove a contact from a buyer company' })
  removeContact(
    @Param('id') id: string,
    @Param('contactId') contactId: string,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.companiesService.removeContact(id, contactId, actor);
  }
}
