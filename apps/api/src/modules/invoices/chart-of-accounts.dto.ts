import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountType } from '@prisma/client';
import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateChartAccountDto {
  @ApiProperty({ example: '1200', maxLength: 20 })
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  code!: string;

  @ApiProperty({ example: 'Prepaid Expenses', maxLength: 120 })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ enum: AccountType })
  @IsEnum(AccountType)
  type!: AccountType;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ description: 'Allow this cash/bank asset account as an expense payment source' })
  @IsOptional()
  @IsBoolean()
  isPaymentAccount?: boolean;
}

export class UpdateChartAccountDto extends PartialType(CreateChartAccountDto) {}

export class CreateFundsTransferDto {
  @ApiProperty({ example: 'account_1010', description: 'Cash/bank account to transfer from' })
  @IsString()
  fromAccountId!: string;

  @ApiProperty({ example: 'account_1000', description: 'Cash/bank account to transfer to' })
  @IsString()
  toAccountId!: string;

  @ApiProperty({ example: 250000, description: 'Transfer amount in BDT poisha', minimum: 1 })
  @IsInt()
  @Min(1)
  amountMinor!: number;

  @ApiProperty({ example: '2026-11-30T00:00:00.000Z' })
  @IsDateString()
  entryDate!: string;

  @ApiPropertyOptional({ example: 'Transfer to petty cash', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
}

export class CreateOpeningBalanceDto {
  @ApiProperty({ example: 'account_1010', description: 'Cash/bank asset account receiving the opening balance' })
  @IsString()
  assetAccountId!: string;

  @ApiProperty({ example: 'account_3000', description: 'Equity account credited for the opening balance' })
  @IsString()
  equityAccountId!: string;

  @ApiProperty({ example: 2500000, description: 'Opening balance in BDT poisha', minimum: 1 })
  @IsInt()
  @Min(1)
  amountMinor!: number;

  @ApiProperty({ example: '2026-11-30T00:00:00.000Z' })
  @IsDateString()
  entryDate!: string;

  @ApiPropertyOptional({ example: 'Initial bank balance', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
}
