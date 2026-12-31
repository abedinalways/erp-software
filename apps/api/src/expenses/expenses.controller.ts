import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS, type ExpenseCategory } from '@expotrims/shared-types';
import { Auditable } from '../audit/auditable.decorator';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateExpenseDto } from './dto/expenses.dto';
import { ExpensesService } from './expenses.service';

@ApiTags('Expenses')
@ApiBearerAuth()
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.EXPENSES_VIEW)
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('category') category?: ExpenseCategory,
    @Query('month') month?: string,
    @Query('search') search?: string,
  ) {
    return this.expensesService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      category,
      month,
      search,
    });
  }

  @Get('analytics')
  @RequirePermissions(PERMISSIONS.EXPENSES_VIEW)
  getAnalytics(@Query('month') month?: string) {
    return this.expensesService.getMonthlyAnalytics(month);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.EXPENSES_VIEW)
  findById(@Param('id') id: string) {
    return this.expensesService.findById(id);
  }

  @Post()
  @RequirePermissions(PERMISSIONS.EXPENSES_CREATE)
  @Auditable('Expense', 'EXPENSE_CREATED')
  create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() actor: AuthenticatedRequestUser,
  ) {
    return this.expensesService.create(dto, actor.userId);
  }

  @Delete(':id')
  @RequirePermissions(PERMISSIONS.EXPENSES_DELETE)
  @Auditable('Expense', 'EXPENSE_DELETED')
  delete(@Param('id') id: string) {
    return this.expensesService.delete(id);
  }
}
