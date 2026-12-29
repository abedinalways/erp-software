import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateLcDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  lcNumber!: string;

  @ApiProperty()
  @IsString()
  companyId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  beneficiaryAccountId?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  issuingBank!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  advisingBank?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lcDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  shipmentDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  tenorDays?: number;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  lcValueUsd!: number;

  @ApiPropertyOptional({ enum: ['DRAFT', 'OPENED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'OPENED'])
  status?: 'DRAFT' | 'OPENED';

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  piIds!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateLcStageDto {
  @ApiProperty({
    enum: [
      'DRAFT',
      'OPENED',
      'AMENDED',
      'DOCS_SUBMITTED',
      'ACCEPTED',
      'MATURED',
      'REALIZED',
    ],
  })
  @IsIn([
    'DRAFT',
    'OPENED',
    'AMENDED',
    'DOCS_SUBMITTED',
    'ACCEPTED',
    'MATURED',
    'REALIZED',
  ])
  status!:
    | 'DRAFT'
    | 'OPENED'
    | 'AMENDED'
    | 'DOCS_SUBMITTED'
    | 'ACCEPTED'
    | 'MATURED'
    | 'REALIZED';

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  maturityDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  realizedAmountUsd?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class AddLcAmendmentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  amendmentDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  newLcValueUsd?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  newShipmentDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  newExpiryDate?: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  summary!: string;
}
