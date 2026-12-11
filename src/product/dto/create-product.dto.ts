import { PricingUnit, ProductType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsUUID()
  public businessId: string;

  @IsOptional()
  @IsUUID()
  public categoryId?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Transform(({ value }) => value?.toString().trim().toUpperCase())
  public sku: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  public name: string;

  @IsEnum(ProductType)
  public type: ProductType;

  @IsOptional()
  @IsEnum(PricingUnit)
  public pricingUnit?: PricingUnit;

  @IsInt()
  @Min(0)
  public price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  public costPrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  public unit?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  public durationMinutes?: number | null;

  @IsOptional()
  @IsBoolean()
  public trackStock?: boolean;
}
