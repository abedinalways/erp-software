import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ALL_PERMISSIONS,
  SYSTEM_ROLE_PRESETS,
  type PermissionKey,
  type SystemRolePreset,
} from '@expotrims/shared-types';

function toNullableTrimmed({ value }: { value: unknown }): unknown {
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  }
  return value;
}

export class CreateEmployeeDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, and one number.',
  })
  password!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName!: string;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  department?: string | null;

  @IsOptional()
  @Transform(toNullableTrimmed)
  @IsString()
  @MaxLength(80)
  designation?: string | null;

  @IsIn(SYSTEM_ROLE_PRESETS)
  rolePreset!: SystemRolePreset;

  @IsOptional()
  @IsArray()
  @IsIn(ALL_PERMISSIONS, { each: true })
  customPermissions?: PermissionKey[];
}
