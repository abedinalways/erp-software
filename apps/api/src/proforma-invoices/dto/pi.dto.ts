import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

function toNullableTrimmed({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value;
}

export class CreatePiDto {
  @IsString()
  @MinLength(1)
  companyId!: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  orderIds!: string[];

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  piNumber?: string | null;

  @IsOptional()
  @IsDateString()
  piDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  piValueUsd?: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(40)
  hsCode?: string | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(25)
  tolerancePercent?: number;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  ourBankName!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(40)
  ourBankSwift?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  ourBankAccountNo?: string | null;

  @IsString()
  @MinLength(2)
  @MaxLength(180)
  advisingBank!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  offerValidity!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  packingTerms?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  shipmentTerms?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  deliveryTerms?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  paymentTerms!: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  documentsTerms?: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(500)
  otherTerms?: string | null;
}
