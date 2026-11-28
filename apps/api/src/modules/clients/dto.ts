import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateClientDto {
  @ApiProperty({ example: 'Acme Logistics', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'Logistics', minLength: 2, maxLength: 80 })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  sector!: string;

  @ApiProperty({ example: 'Migrated their order platform to a modern stack.', minLength: 10, maxLength: 800 })
  @IsString()
  @MinLength(10)
  @MaxLength(800)
  note!: string;

  @ApiPropertyOptional({ example: 'https://acme-logistics.com' })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  linkUrl?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/logos/acme.png' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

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

export class UpdateClientDto extends PartialType(CreateClientDto) {}
