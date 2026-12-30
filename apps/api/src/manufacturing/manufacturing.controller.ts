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
import { PERMISSIONS, type LabDipStatus } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { BomService } from './bom.service';
import {
  CreateLabDipDto,
  CreateSupplierCertificateDto,
  UpdateLabDipStatusDto,
  UpsertBomRecipeDto,
} from './dto/manufacturing.dto';
import { LabComplianceService } from './lab-compliance.service';

@ApiTags('Manufacturing BOM & Lab Compliance')
@ApiBearerAuth()
@Controller('manufacturing')
export class ManufacturingController {
  constructor(
    private readonly bomService: BomService,
    private readonly labComplianceService: LabComplianceService,
  ) {}

  @Get('bom')
  @RequirePermissions(PERMISSIONS.PRODUCTION_VIEW)
  listBom(@Query('itemCatalogueId') itemCatalogueId?: string) {
    return this.bomService.listRecipes(itemCatalogueId);
  }

  @Get('bom/calculate')
  @RequirePermissions(PERMISSIONS.PRODUCTION_VIEW)
  calculateBom(
    @Query('itemCatalogueId') itemCatalogueId: string,
    @Query('orderQty') orderQty: string,
  ) {
    return this.bomService.calculateRequirement(
      itemCatalogueId,
      Number(orderQty),
    );
  }

  @Post('bom')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemBomRecipe', 'BOM_RECIPE_SAVED')
  upsertBom(@Body() dto: UpsertBomRecipeDto) {
    return this.bomService.upsertRecipe(dto);
  }

  @Delete('bom/:id')
  @RequirePermissions(PERMISSIONS.CATALOGUE_MANAGE)
  @Auditable('ItemBomRecipe', 'BOM_RECIPE_DELETED')
  deleteBom(@Param('id') id: string) {
    return this.bomService.deleteRecipe(id);
  }

  @Get('lab-dips')
  @RequirePermissions(PERMISSIONS.SAMPLES_VIEW)
  listLabDips(@Query('status') status?: LabDipStatus) {
    return this.labComplianceService.listLabDips(status);
  }

  @Post('lab-dips')
  @RequirePermissions(PERMISSIONS.SAMPLES_CREATE)
  @Auditable('LabDipApproval', 'LAB_DIP_CREATED')
  createLabDip(
    @Body() dto: CreateLabDipDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.labComplianceService.createLabDip(dto, actor.userId);
  }

  @Patch('lab-dips/:id/status')
  @RequirePermissions(PERMISSIONS.SAMPLES_EDIT)
  @Auditable('LabDipApproval', 'LAB_DIP_STATUS_UPDATED')
  updateLabDipStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLabDipStatusDto,
  ) {
    return this.labComplianceService.updateLabDipStatus(id, dto);
  }

  @Get('certificates')
  @RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
  listCertificates(@Query('supplierId') supplierId?: string) {
    return this.labComplianceService.listCertificates(supplierId);
  }

  @Post('certificates')
  @RequirePermissions(PERMISSIONS.SUPPLIERS_EDIT)
  @Auditable('SupplierCertificate', 'SUPPLIER_CERT_ADDED')
  addCertificate(@Body() dto: CreateSupplierCertificateDto) {
    return this.labComplianceService.addCertificate(dto);
  }

  @Delete('certificates/:id')
  @RequirePermissions(PERMISSIONS.SUPPLIERS_EDIT)
  @Auditable('SupplierCertificate', 'SUPPLIER_CERT_DELETED')
  deleteCertificate(@Param('id') id: string) {
    return this.labComplianceService.deleteCertificate(id);
  }
}
