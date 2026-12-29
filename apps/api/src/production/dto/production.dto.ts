import { Transform } from 'class-transformer';
import {
  IsBoolean,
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
  PRODUCTION_STATUSES,
  TRIM_UOMS,
  type ProductionStatus,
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

export class CreateProductionOrderDto {
  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  salesOrderItemId?: string | null;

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
  @MaxLength(60)
  color?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(120)
  measurement?: string | null;

  @IsIn(TRIM_UOMS)
  uom!: TrimUom;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  department!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  machineName?: string | null;

  @IsNumber()
  @Min(0.01)
  targetQty!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsDateString()
  targetDate?: string | null;
}

export class RecordProductionOutputDto {
  @IsNumber()
  @Min(0)
  goodQty!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rejectedQty?: number;

  @IsOptional()
  @IsIn(PRODUCTION_STATUSES)
  status?: ProductionStatus;

  @IsOptional()
  @IsBoolean()
  logRejectionToWastage?: boolean;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(300)
  note?: string | null;
}

export class ConsumeProductionRmDto {
  @IsString()
  @MinLength(1)
  rmLotId!: string;

  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(200)
  note?: string | null;
}
