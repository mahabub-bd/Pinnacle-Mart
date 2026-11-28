import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateTestimonialDto {
  @ApiProperty({ example: 'They delivered ahead of schedule and on budget.', minLength: 10, maxLength: 2000 })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  quote!: string;

  @ApiProperty({ example: 'Sarah Ahmed', maxLength: 120 })
  @IsString()
  @MaxLength(120)
  author!: string;

  @ApiProperty({ example: 'COO', maxLength: 120 })
  @IsString()
  @MaxLength(120)
  role!: string;

  @ApiProperty({ example: 'Acme Logistics', maxLength: 120 })
  @IsString()
  @MaxLength(120)
  company!: string;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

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

export class UpdateTestimonialDto extends PartialType(CreateTestimonialDto) {}
