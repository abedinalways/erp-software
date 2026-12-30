import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

function toNullableTrimmed({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value;
}

export class DeliveryChallanItemDto {
  @IsString()
  @MinLength(1)
  salesOrderItemId!: string;

  @IsNumber()
  @Min(0.01)
  quantityDelivered!: number;
}

export class CreateDeliveryChallanDto {
  @IsString()
  @MinLength(1)
  companyId!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(60)
  vehicleNumber?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  driverName?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(30)
  driverPhone?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(300)
  note?: string | null;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DeliveryChallanItemDto)
  items!: DeliveryChallanItemDto[];
}

export class ChallanItemRejectionDto {
  @IsString()
  @MinLength(1)
  challanItemId!: string;

  @IsNumber()
  @Min(0)
  rejectedQty!: number;
}

export class MarkChallanDeliveredDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChallanItemRejectionDto)
  rejections?: ChallanItemRejectionDto[];
}
