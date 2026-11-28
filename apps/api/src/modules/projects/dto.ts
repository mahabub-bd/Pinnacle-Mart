import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const PROJECT_PALETTES = ['emerald', 'graphite', 'moss', 'signal'] as const;

export class CreateProjectDto {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(140)
  slug?: string;

  @IsString()
  @MaxLength(120)
  client!: string;

  @IsString()
  @MaxLength(80)
  industry!: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  year!: number;

  @IsString()
  @MaxLength(600)
  summary!: string;

  @IsString()
  @MaxLength(4000)
  challenge!: string;

  @IsString()
  @MaxLength(4000)
  approach!: string;

  @IsString()
  @MaxLength(4000)
  outcome!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  stack?: string[];

  @IsOptional()
  @IsIn(PROJECT_PALETTES)
  palette?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
