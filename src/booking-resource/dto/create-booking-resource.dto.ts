import { BookingResourceType } from '@prisma/client';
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

export class CreateBookingResourceDto {
  @IsUUID()
  public storeId: string;

  @IsUUID()
  public productId: string;

  @IsOptional()
  @IsUUID()
  public providerId?: string | null;

  @IsEnum(BookingResourceType)
  public type: BookingResourceType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  public capacity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  public priceOverride?: number | null;

  @IsOptional()
  @IsInt()
  @IsPositive()
  public durationOverride?: number | null;

  @IsOptional()
  @IsBoolean()
  public isActive?: boolean;
}
