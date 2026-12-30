import { Module } from '@nestjs/common';
import { BomService } from './bom.service';
import { LabComplianceService } from './lab-compliance.service';
import { ManufacturingController } from './manufacturing.controller';

@Module({
  controllers: [ManufacturingController],
  providers: [BomService, LabComplianceService],
  exports: [BomService, LabComplianceService],
})
export class ManufacturingModule {}
