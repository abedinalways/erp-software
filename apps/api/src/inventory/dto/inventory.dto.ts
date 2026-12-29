import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TRIM_UOMS, type TrimUom } from '@expotrims/shared-types';

function toNullableTrimmed({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value;
}

export class RmStockAdjustDto {
  @IsString()
  @MinLength(1)
  rmCatalogueId!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  color!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  dyeLot!: string;

  @IsIn(['IN', 'OUT'])
  direction!: 'IN' | 'OUT';

  @IsNumber()
  @Min(0.0001)
  quantity!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(200)
  reason?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  referenceCode?: string | null;
}

export class FinishedStockAdjustDto {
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
  @MaxLength(60)
  color?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(100)
  measurement?: string | null;

  @IsIn(TRIM_UOMS)
  uom!: TrimUom;

  @IsIn(['IN', 'OUT'])
  direction!: 'IN' | 'OUT';

  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(200)
  reason?: string | null;
}

export class CreateWastageDto {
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

  @IsIn(TRIM_UOMS)
  uom!: TrimUom;

  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(200)
  note?: string | null;
}

export class SellWastageDto {
  @IsNumber()
  @Min(0.01)
  quantitySold!: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  buyerName!: string;

  @IsNumber()
  @Min(0)
  saleAmountBdt!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(200)
  note?: string | null;
}
