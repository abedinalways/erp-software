import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class UpsertBomRecipeDto {
  @ApiProperty()
  @IsString()
  itemCatalogueId!: string;

  @ApiProperty()
  @IsString()
  rmCatalogueId!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.0001)
  qtyPer1000Units!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  wastagePercent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateLabDipDto {
  @ApiProperty()
  @IsString()
  companyId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  buyerBrand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  styleNumber?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  colorName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pantoneRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shadeOption?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateLabDipStatusDto {
  @ApiProperty({ enum: ['PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED'] })
  @IsIn(['PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED'])
  status!: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shadeOption?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class CreateSupplierCertificateDto {
  @ApiProperty()
  @IsString()
  supplierId!: string;

  @ApiProperty({
    enum: ['OEKO_TEX_100', 'FSC', 'GRS', 'GOTS', 'ISO_9001', 'BSCI'],
  })
  @IsIn(['OEKO_TEX_100', 'FSC', 'GRS', 'GOTS', 'ISO_9001', 'BSCI'])
  standard!: 'OEKO_TEX_100' | 'FSC' | 'GRS' | 'GOTS' | 'ISO_9001' | 'BSCI';

  @ApiProperty()
  @IsString()
  @MinLength(2)
  certificateNo!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  issuedBy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiProperty()
  @IsDateString()
  expiresAt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
