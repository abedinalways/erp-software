import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  CURRENCIES,
  PURCHASE_KINDS,
  TRIM_UOMS,
  type Currency,
  type PurchaseKind,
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

export class PurchaseItemDto {
  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  rmCatalogueId?: string | null;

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
  @MaxLength(60)
  dyeLot?: string | null;

  @IsIn(TRIM_UOMS)
  uom!: TrimUom;

  @IsNumber()
  @Min(0.01)
  quantityOrdered!: number;

  @IsNumber()
  @Min(0)
  unitPrice!: number;
}

export class CreatePurchaseOrderDto {
  @IsIn(PURCHASE_KINDS)
  kind!: PurchaseKind;

  @IsString()
  @MinLength(1)
  supplierId!: string;

  @IsIn(CURRENCIES)
  currency!: Currency;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsDateString()
  expectedDate?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(400)
  notes?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PurchaseItemDto)
  items!: PurchaseItemDto[];
}

export class ReceivePurchaseItemDto {
  @IsString()
  @MinLength(1)
  purchaseItemId!: string;

  @IsNumber()
  @Min(0.01)
  receiveQty!: number;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  dyeLot?: string | null;
}

export class ReceivePurchaseDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReceivePurchaseItemDto)
  items!: ReceivePurchaseItemDto[];

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(300)
  note?: string | null;
}
