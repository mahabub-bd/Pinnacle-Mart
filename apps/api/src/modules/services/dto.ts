import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ example: 'Web Application Development', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;

  @ApiPropertyOptional({ example: 'web-application-development', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @ApiProperty({ example: 'Modern web apps built to scale.', maxLength: 200 })
  @IsString()
  @MaxLength(200)
  tagline!: string;

  @ApiProperty({ example: 'Full-stack development from discovery to launch.', maxLength: 8000 })
  @IsString()
  @MaxLength(8000)
  description!: string;

  @ApiPropertyOptional({ example: 'code', enum: SERVICE_ICONS })
  @IsOptional()
  @IsIn(SERVICE_ICONS)
  icon?: string;

  @ApiPropertyOptional({ example: ['Discovery workshops', 'Agile delivery'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional({ example: 'Fixed scope or retainer', maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  engagement?: string;

  @ApiPropertyOptional({ example: 'From BDT 10,000', maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  startingAt?: string;

  @ApiPropertyOptional({ example: 1, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) { }
