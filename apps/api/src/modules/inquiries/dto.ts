import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InquiryStatus } from '@prisma/client';
import { IsEmail, IsIn, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export const BUDGET_BANDS = [
  'Under BDT 5k',
  'BDT 5k – BDT 15k',
  'BDT 15k – BDT 40k',
  'BDT 40k – BDT 100k',
  'Above BDT 100k',
  'Not sure yet',
] as const;

export class CreateInquiryDto {
  @ApiProperty({ example: 'Jane Doe', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'jane@company.com', maxLength: 180 })
  @IsEmail({}, { message: 'Enter a valid email address so we can reply.' })
  @MaxLength(180)
  email!: string;

  @ApiPropertyOptional({ example: 'Company Inc.', maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @ApiPropertyOptional({ example: '+880 1700 000000', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  phone?: string;

  @ApiPropertyOptional({ example: 'Web application development', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  service?: string;

  @ApiPropertyOptional({ example: 'BDT 15k – BDT 40k', enum: BUDGET_BANDS })
  @IsOptional()
  @IsIn(BUDGET_BANDS)
  budget?: string;

  @ApiProperty({ example: 'We need a new customer portal with SSO.', minLength: 20, maxLength: 4000 })
  @IsString()
  @MinLength(20, { message: 'Tell us a little more — at least 20 characters.' })
  @MaxLength(4000)
  message!: string;

  @ApiPropertyOptional({ example: 'website-contact-form', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  source?: string;

  /** Honeypot: real people leave this empty. */
  @ApiPropertyOptional({ example: '', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

export class UpdateInquiryDto {
  @ApiPropertyOptional({ example: InquiryStatus.NEW, enum: InquiryStatus })
  @IsOptional()
  @IsIn(Object.values(InquiryStatus))
  status?: InquiryStatus;

  @ApiPropertyOptional({ example: 'Called the client on Monday.', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class ListInquiriesQuery {
  @ApiPropertyOptional({ example: 'NEW', enum: [...Object.values(InquiryStatus), 'ALL'] })
  @IsOptional()
  @IsIn([...Object.values(InquiryStatus), 'ALL'])
  status?: string;

  @ApiPropertyOptional({ example: 'portal', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  page?: string;

  @ApiPropertyOptional({ example: '20' })
  @IsOptional()
  @IsString()
  limit?: string;
}

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 122.5, description: 'BDT value of one US dollar for catalog price conversion' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  usdToBdtRate?: number;

  @ApiPropertyOptional({ example: 'Pinnacle Mart', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  siteName?: string;

  @ApiPropertyOptional({ example: 'Software that ships.', maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  tagline?: string;

  @ApiPropertyOptional({ example: 'hello@pinnaclemart.com', maxLength: 180 })
  @IsOptional()
  @IsEmail()
  @MaxLength(180)
  email?: string;

  @ApiPropertyOptional({ example: '+880 1700 000000', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  phone?: string;

  @ApiPropertyOptional({ example: '12 Gulshan Avenue, Dhaka', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  address?: string;

  @ApiPropertyOptional({ example: 'Dhaka, Bangladesh', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @ApiPropertyOptional({ example: 'https://x.com/pinnaclemart', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  twitter?: string;

  @ApiPropertyOptional({ example: 'https://www.facebook.com/pinnaclemart', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  facebook?: string;

  @ApiPropertyOptional({ example: 'https://www.linkedin.com/company/pinnaclemart', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  linkedin?: string;

  @ApiPropertyOptional({ example: 'https://www.youtube.com/@pinnaclemart', maxLength: 240 })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  youtube?: string;

  @ApiPropertyOptional({ example: 'We build web platforms for growing businesses.', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  aboutShort?: string;

  @ApiPropertyOptional({ example: 2015, minimum: 1990 })
  @IsOptional()
  @IsInt()
  @Min(1990)
  foundedYear?: number;
}

export class UpdateInquiryBody extends PartialType(UpdateInquiryDto) { }
