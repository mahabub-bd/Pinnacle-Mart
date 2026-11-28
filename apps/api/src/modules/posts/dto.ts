import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePostDto {
  @ApiProperty({ example: 'Scaling a marketplace platform', minLength: 2, maxLength: 160 })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title!: string;

  @ApiPropertyOptional({ example: 'scaling-a-marketplace-platform', maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  slug?: string;

  @ApiProperty({ example: 'Lessons from scaling order volume 10x.', maxLength: 600 })
  @IsString()
  @MaxLength(600)
  excerpt!: string;

  @ApiProperty({ example: '## Introduction\n\nFull post body in markdown...', maxLength: 60000 })
  @IsString()
  @MaxLength(60000)
  content!: string;

  @ApiPropertyOptional({ example: 'Engineering', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  category?: string;

  @ApiPropertyOptional({ example: 'Mahabub Hossain', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  author?: string;

  @ApiPropertyOptional({ example: 6, minimum: 1, maximum: 90 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  readMinutes?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @ApiPropertyOptional({ example: '2026-01-15T09:00:00.000Z', format: 'date-time' })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

export class UpdatePostDto extends PartialType(CreatePostDto) {}
