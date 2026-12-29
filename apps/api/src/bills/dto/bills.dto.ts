import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateBuyerBillDto {
  @ApiProperty()
  @IsString()
  companyId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lcId?: string;

  @ApiProperty({ enum: ['LC_COMMERCIAL', 'CASH_INVOICE'] })
  @IsIn(['LC_COMMERCIAL', 'CASH_INVOICE'])
  billType!: 'LC_COMMERCIAL' | 'CASH_INVOICE';

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  billDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ enum: ['USD', 'BDT'] })
  @IsOptional()
  @IsIn(['USD', 'BDT'])
  currency?: 'USD' | 'BDT';

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  exchangeRateBdt?: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  challanIds!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class RecordBillPaymentDto {
  @ApiProperty()
  @IsString()
  bankAccountId!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  bankCharge?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}
