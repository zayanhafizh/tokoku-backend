import { StockMovementType } from '@prisma/client';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export const adjustableMovementTypes = [
  StockMovementType.IN,
  StockMovementType.OUT,
  StockMovementType.ADJUSTMENT,
] as const;

export class AdjustStockDto {
  @IsIn(adjustableMovementTypes)
  public type: (typeof adjustableMovementTypes)[number];

  // IN/OUT: jumlah yang ditambah/dikurangi. ADJUSTMENT: jumlah stok akhir hasil stock opname.
  @IsInt()
  @Min(0)
  public quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  public note?: string;
}
