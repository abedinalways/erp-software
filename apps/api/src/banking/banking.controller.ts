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
import { PERMISSIONS, type AccountCategory } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { BankingService } from './banking.service';
import {
  CreateBankAccountDto,
  CreateTransferDto,
  UpdateBankAccountDto,
} from './dto/banking.dto';

@ApiTags('Banking')
@ApiBearerAuth()
@Controller('banking')
export class BankingController {
  constructor(private readonly bankingService: BankingService) {}

  @Get('accounts')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_VIEW)
  listAccounts(
    @Query('category') category?: AccountCategory,
    @Query('onlyLcEligible') onlyLcEligible?: string,
  ) {
    return this.bankingService.listAccounts({
      category,
      onlyLcEligible: onlyLcEligible === 'true',
    });
  }

  @Post('accounts')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_CREATE)
  @Auditable('BankAccount', 'BANK_ACCOUNT_CREATED')
  createAccount(@Body() dto: CreateBankAccountDto) {
    return this.bankingService.createAccount(dto);
  }

  @Patch('accounts/:id')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_EDIT)
  @Auditable('BankAccount', 'BANK_ACCOUNT_UPDATED')
  updateAccount(@Param('id') id: string, @Body() dto: UpdateBankAccountDto) {
    return this.bankingService.updateAccount(id, dto);
  }

  @Delete('accounts/:id')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_DELETE)
  @Auditable('BankAccount', 'BANK_ACCOUNT_DELETED')
  deleteAccount(@Param('id') id: string) {
    return this.bankingService.deleteAccount(id);
  }

  @Get('transfers')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_VIEW)
  listTransfers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.bankingService.listTransfers({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Post('transfers')
  @RequirePermissions(PERMISSIONS.BANK_ACCOUNTS_TRANSFER)
  @Auditable('AccountTransfer', 'CONTRA_TRANSFER_CREATED')
  createTransfer(
    @Body() dto: CreateTransferDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.bankingService.createTransfer(dto, actor.userId);
  }
}
