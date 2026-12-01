import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsEmail,
  IsInt,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExpenseCategory, InvoiceStatus, PaymentMethod } from '@prisma/client';

export class InvoiceItemDto {
  @ApiPropertyOptional({ description: 'Catalog item this line came from' })
  @IsOptional()
  @IsString()
  catalogItemId?: string;

  @ApiProperty({ example: 'Landing page design & build', maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  description!: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  @Max(10_000)
  quantity!: number;

  @ApiProperty({ example: 12500000, description: 'Unit price in poisha (1/100 BDT)' })
  @IsInt()
  @Min(0)
  unitPriceMinor!: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: 'Acme Logistics', maxLength: 160 })
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  clientName!: string;

  @ApiPropertyOptional({ example: 'accounts@acme.com' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  clientEmail?: string;

  @ApiPropertyOptional({ example: '+880 1700-000000' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  clientPhone?: string;

  @ApiPropertyOptional({ example: 'House 27, Road 11, Banani, Dhaka' })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  clientAddress?: string;

  @ApiPropertyOptional({ enum: InvoiceStatus })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z' })
  @IsDateString()
  issueDate!: string;

  @ApiProperty({ example: '2026-12-28T00:00:00.000Z' })
  @IsDateString()
  dueDate!: string;

  @ApiPropertyOptional({ example: 15, description: 'VAT percent, 0–100', minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(100)
  taxRate?: number;

  @ApiPropertyOptional({ example: 0, description: 'Discount in poisha', minimum: 0 })
  @IsInt()
  @Min(0)
  discountMinor?: number;

  @ApiPropertyOptional({ example: 122.5, description: 'BDT value of one US dollar used for this invoice' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  usdToBdtRate?: number;

  @ApiPropertyOptional({ example: 'Payable within 30 days.', maxLength: 600 })
  @IsOptional()
  @IsString()
  @MaxLength(600)
  notes?: string;

  @ApiPropertyOptional({ description: 'Revenue account to credit when the invoice is sent' })
  @IsOptional()
  @IsString()
  revenueAccountId?: string;

  @ApiPropertyOptional({ description: 'Contra-revenue account to debit for invoice discounts', example: 'account_4090' })
  @IsOptional()
  @IsString()
  discountAccountId?: string;

  @ApiProperty({ type: [InvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items!: InvoiceItemDto[];
}

export class UpdateInvoiceDto extends PartialType(CreateInvoiceDto) {}

export class CreatePaymentDto {
  @ApiProperty({ example: 12500000, description: 'Amount in poisha' })
  @IsInt()
  @Min(1)
  amountMinor!: number;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional({ description: 'Cash/bank account receiving the payment' })
  @IsOptional()
  @IsString()
  paymentAccountId?: string;

  @ApiPropertyOptional({ example: 'TRX-889231' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;

  @ApiPropertyOptional({ example: 'First milestone', maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  note?: string;

  @ApiPropertyOptional({ example: '2026-12-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  paidAt?: string;
}

export class CreateExpenseDto {
  @ApiProperty({ example: 'Renewed Figma seats', maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  description!: string;

  @ApiPropertyOptional({ enum: ExpenseCategory })
  @IsOptional()
  @IsEnum(ExpenseCategory)
  category?: ExpenseCategory;

  @ApiPropertyOptional({ description: 'Managed vendor id' })
  @IsOptional()
  @IsString()
  vendorId?: string | null;

  @ApiPropertyOptional({ enum: ['BDT', 'USD'], default: 'BDT' })
  @IsOptional()
  @IsIn(['BDT', 'USD'])
  currency?: string;

  @ApiProperty({ example: 4500000, description: 'Amount in the selected currency minor unit' })
  @IsInt()
  @Min(1)
  amountMinor!: number;

  @ApiPropertyOptional({ description: 'Active cash/bank account used to pay this expense' })
  @IsOptional()
  @IsString()
  paymentAccountId?: string;

  @ApiPropertyOptional({ description: 'Expense account to debit for this expense' })
  @IsOptional()
  @IsString()
  expenseAccountId?: string;

  @ApiPropertyOptional({ example: '2026-11-28T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  spentAt?: string;
}

export class UpdateExpenseDto extends PartialType(CreateExpenseDto) {}

export class CreateVendorDto {
  @ApiProperty({ example: 'Figma Inc.', maxLength: 120 })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactName?: string | null;

  @ApiPropertyOptional({ maxLength: 160 })
  @IsOptional()
  @IsEmail()
  @IsString()
  @MaxLength(160)
  email?: string | null;

  @ApiPropertyOptional({ maxLength: 40 })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateVendorDto extends PartialType(CreateVendorDto) {}

export class UpsertCatalogItemDto {
  @ApiProperty({ example: 'Landing page design', maxLength: 160 })
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @ApiPropertyOptional({ enum: ['SERVICE', 'PRODUCT'] })
  @IsOptional()
  @IsString()
  kind?: 'SERVICE' | 'PRODUCT';

  @ApiPropertyOptional({ example: 'Design', maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;

  @ApiPropertyOptional({ example: 'project', maxLength: 40 })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  unit?: string;

  @ApiProperty({ example: 12500000, description: 'Sale price in poisha' })
  @IsInt()
  @Min(0)
  salePriceMinor!: number;

  @ApiPropertyOptional({ enum: ['BDT', 'USD'], default: 'BDT' })
  @IsOptional()
  @IsIn(['BDT', 'USD'])
  currency?: string;

  @ApiPropertyOptional({ example: 0, description: 'Purchase/cost price in poisha' })
  @IsOptional()
  @IsInt()
  @Min(0)
  purchasePriceMinor?: number;

  @ApiPropertyOptional({ example: 'Excludes hosting', maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  notes?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  active?: boolean;
}

export class UpdateCatalogItemDto extends PartialType(UpsertCatalogItemDto) {}
