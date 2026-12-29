import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class RouteToProductionDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  department!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  machineName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  targetDate?: string;
}

export class RouteToPurchaseDto {
  @ApiProperty()
  @IsString()
  supplierId!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.0001)
  unitPrice!: number;

  @ApiPropertyOptional({ enum: ['BDT', 'USD'] })
  @IsOptional()
  @IsIn(['BDT', 'USD'])
  currency?: 'BDT' | 'USD';

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expectedDate?: string;
}

export class AllocateInventoryDto {
  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  quantity!: number;
}
