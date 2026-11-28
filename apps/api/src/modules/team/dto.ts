import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateTeamMemberDto {
  @ApiProperty({ example: 'Mahabub Hossain', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'Founder & Lead Engineer', maxLength: 120 })
  @IsString()
  @MaxLength(120)
  role!: string;

  @ApiProperty({ example: 'Leads engineering and delivery across client projects.', maxLength: 2000 })
  @IsString()
  @MaxLength(2000)
  bio!: string;

  @ApiPropertyOptional({ example: ['Platform architecture', 'Team leadership'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  focus?: string[];

  @ApiPropertyOptional({ example: 'mahabub@pinnaclemart.com', maxLength: 180 })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  email?: string;

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/mahabub', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  linkedin?: string;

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

export class UpdateTeamMemberDto extends PartialType(CreateTeamMemberDto) {}
