import { PaymentMethod } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class SalePaymentDto {
  @IsEnum(PaymentMethod)
  public method: PaymentMethod;

  @IsInt()
  @IsPositive()
  public amount: number;

  // Untuk CASH: uang yang diterima dari pelanggan, kembalian dihitung otomatis.
  @IsOptional()
  @IsInt()
  @Min(0)
  public amountReceived?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  public reference?: string;
}
