import { PartialType } from '@nestjs/mapped-types';
import { IsEmail, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { InquiryStatus } from '@prisma/client';

export const BUDGET_BANDS = [
  'Under $5k',
  '$5k – $15k',
  '$15k – $40k',
  '$40k – $100k',
  'Above $100k',
  'Not sure yet',
] as const;

export class CreateInquiryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsEmail({}, { message: 'Enter a valid email address so we can reply.' })
  @MaxLength(180)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  service?: string;

  @IsOptional()
  @IsIn(BUDGET_BANDS)
  budget?: string;

  @IsString()
  @MinLength(20, { message: 'Tell us a little more — at least 20 characters.' })
  @MaxLength(4000)
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  source?: string;

  /** Honeypot: real people leave this empty. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

export class UpdateInquiryDto {
  @IsOptional()
  @IsIn(Object.values(InquiryStatus))
  status?: InquiryStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class ListInquiriesQuery {
  @IsOptional()
  @IsIn([...Object.values(InquiryStatus), 'ALL'])
  status?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;
}

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  siteName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  tagline?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(180)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  linkedin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  github?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  facebook?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  aboutShort?: string;

  @IsOptional()
  @IsInt()
  @Min(1990)
  foundedYear?: number;
}

export class UpdateInquiryBody extends PartialType(UpdateInquiryDto) {}
