import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

const EXPENSE_CATEGORIES = [
  'CONVEYANCE',
  'ENTERTAINMENT',
  'FACTORY_RENT',
  'UTILITIES',
  'OFFICE_SUPPLIES',
  'TELEPHONE_INTERNET',
  'SALARIES',
  'TRANSPORT',
  'MAINTENANCE',
  'PRINTING_STATIONERY',
  'SECURITY',
  'STAFF_WELFARE',
  'MARKETING_PROMOTION',
  'BANK_CHARGES',
  'OFFICE_ADMIN',
  'OTHER',
] as const;

export class ExpenseLineItemDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  description!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class CreateExpenseDto {
  @ApiProperty({ enum: EXPENSE_CATEGORIES })
  @IsIn(EXPENSE_CATEGORIES)
  category!: (typeof EXPENSE_CATEGORIES)[number];

  @ApiProperty()
  @IsString()
  @MinLength(2)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expenseDate?: string;

  @ApiPropertyOptional({ enum: ['BDT', 'USD'] })
  @IsOptional()
  @IsIn(['BDT', 'USD'])
  currency?: 'BDT' | 'USD';

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bankAccountId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  boughtFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  submittedBy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  designation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  advanceFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  advanceAmount?: number;

  @ApiPropertyOptional({ type: [ExpenseLineItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExpenseLineItemDto)
  lineItems?: ExpenseLineItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
