import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ example: 'Acme Order Portal', minLength: 2, maxLength: 140 })
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @ApiPropertyOptional({ example: 'acme-order-portal', maxLength: 140 })
  @IsOptional()
  @IsString()
  @MaxLength(140)
  slug?: string;

  @ApiProperty({ example: 'Acme Logistics', maxLength: 120 })
  @IsString()
  @MaxLength(120)
  client!: string;

  @ApiProperty({ example: 'Logistics', maxLength: 80 })
  @IsString()
  @MaxLength(80)
  industry!: string;

  @ApiProperty({ example: 2025, minimum: 2000, maximum: 2100 })
  @IsInt()
  @Min(2000)
  @Max(2100)
  year!: number;

  @ApiProperty({ example: 'A self-service order portal for B2B customers.', maxLength: 600 })
  @IsString()
  @MaxLength(600)
  summary!: string;

  @ApiProperty({ example: 'Orders were handled over email with no tracking.', maxLength: 4000 })
  @IsString()
  @MaxLength(4000)
  challenge!: string;

  @ApiProperty({ example: 'We built a portal with real-time order status.', maxLength: 4000 })
  @IsString()
  @MaxLength(4000)
  approach!: string;

  @ApiProperty({ example: 'Order turnaround dropped from days to hours.', maxLength: 4000 })
  @IsString()
  @MaxLength(4000)
  outcome!: string;

  @ApiPropertyOptional({ example: ['Real-time order tracking', 'SSO login'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @ApiPropertyOptional({ example: ['Next.js', 'NestJS', 'PostgreSQL'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  stack?: string[];

  @ApiPropertyOptional({ example: 'emerald', enum: PROJECT_PALETTES })
  @IsOptional()
  @IsIn(PROJECT_PALETTES)
  palette?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/uploads/project.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  imageUrl?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @ApiPropertyOptional({ example: 1, minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
