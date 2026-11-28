import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const SERVICE_ICONS = ['code', 'cloud', 'data', 'layers', 'shield', 'spark', 'globe', 'mail', 'server'] as const;

export class CreateServiceDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @IsString()
  @MaxLength(200)
  tagline!: string;

  @IsString()
  @MaxLength(8000)
  description!: string;

  @IsOptional()
  @IsIn(SERVICE_ICONS)
  icon?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  engagement?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  startingAt?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}
