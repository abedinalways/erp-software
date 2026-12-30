import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  PERMISSIONS,
  type ReportExportDataset,
} from '@expotrims/shared-types';
import type { Response } from 'express';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { ReportsService } from './reports.service';

@ApiTags('MIS Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('mis')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  getExecutiveMis() {
    return this.reportsService.getExecutiveMis();
  }

  @Get('bond-register')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  getBondRegister() {
    return this.reportsService.getBondRegister();
  }

  @Get('export')
  @RequirePermissions(PERMISSIONS.REPORTS_EXPORT)
  async exportCsv(
    @Query('dataset') dataset: ReportExportDataset = 'job-profitability',
    @Res() res: Response,
  ) {
    const file = await this.reportsService.exportCsv(dataset);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.filename}"`,
    );
    res.send(file.content);
  }
}
