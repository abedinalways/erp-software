import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@expotrims/shared-types';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { AccountsService } from './accounts.service';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get('receivables')
  @RequirePermissions(PERMISSIONS.RECEIVABLES_VIEW)
  getReceivables() {
    return this.accountsService.getReceivablesOverview();
  }

  @Get('payables')
  @RequirePermissions(PERMISSIONS.PAYABLES_VIEW)
  getPayables() {
    return this.accountsService.getPayablesOverview();
  }
}
