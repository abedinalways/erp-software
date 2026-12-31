import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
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
  ORDER_PRIORITIES,
  TRIM_UOMS,
  type OrderPriority,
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

export class OrderSizeSplitDto {
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  size!: string;

  @IsNumber()
  @Min(0.01)
  qty!: number;
}

export class SalesOrderItemDto {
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
  @MaxLength(40)
  hsCode?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  styleNumber?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  poNumber?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  jobNumber?: string | null;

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

  @IsNumber()
  @Min(0)
  rateUsd!: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderSizeSplitDto)
  sizeBreakdown?: OrderSizeSplitDto[];
}

export class CreateOrderDto {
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
  buyingHouseId?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  poNumber?: string | null;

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
  @MaxLength(60)
  season?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  jobNumber?: string | null;

  @IsOptional()
  @IsDateString()
  orderDate?: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsDateString()
  deliveryDate?: string | null;

  @IsOptional()
  @IsIn(ORDER_PRIORITIES)
  priority?: OrderPriority;

  @IsOptional()
  @IsBoolean()
  submitForApproval?: boolean;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(600)
  remarks?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SalesOrderItemDto)
  items!: SalesOrderItemDto[];
}

export class OrderTransitionDto {
  @IsIn(['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'CANCELLED'])
  status!: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(400)
  note?: string | null;
}
