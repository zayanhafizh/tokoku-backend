import { DepositStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  public storeId: string;

  @IsUUID()
  public customerId: string;

  @IsUUID()
  public bookingResourceId: string;

  @IsDateString()
  public startAt: string;

  // Kosongkan untuk dihitung dari duration_override resource / duration_minutes produk.
  @IsOptional()
  @IsDateString()
  public endAt?: string;

  @IsOptional()
  @IsDateString()
  public nextBillingDate?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  public depositAmount?: number;

  @IsOptional()
  @IsEnum(DepositStatus)
  public depositStatus?: DepositStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  public notes?: string;
}
