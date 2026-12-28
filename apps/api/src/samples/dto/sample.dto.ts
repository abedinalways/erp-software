import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  SAMPLE_STATUSES,
  TRIM_UOMS,
  type SampleStatus,
  type TrimUom,
} from '@expotrims/shared-types';

function toNullableTrimmed({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value;
}

export class CreateSampleDto {
  @IsString()
  @MinLength(1)
  companyId!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  contactId?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  itemCatalogueId?: string | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  itemName!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(100)
  endBuyer?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  styleNumber?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  color?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(120)
  measurement?: string | null;

  @IsIn(TRIM_UOMS)
  uom!: TrimUom;

  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  materialCostUsd?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  overheadCostUsd?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  quotedRateUsd?: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsDateString()
  targetDate?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(500)
  remarks?: string | null;
}

export class UpdateSampleDto {
  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  contactId?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  itemCatalogueId?: string | null;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  itemName?: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(100)
  endBuyer?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  styleNumber?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  color?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(120)
  measurement?: string | null;

  @IsOptional()
  @IsIn(TRIM_UOMS)
  uom?: TrimUom;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  materialCostUsd?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  overheadCostUsd?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  quotedRateUsd?: number;

  @IsOptional()
  @IsIn(SAMPLE_STATUSES)
  status?: SampleStatus;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsDateString()
  targetDate?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(500)
  remarks?: string | null;
}
