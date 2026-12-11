import { DepositStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateBookingDto {
  @IsOptional()
  @IsDateString()
  public startAt?: string;

  @IsOptional()
  @IsDateString()
  public endAt?: string;

  @IsOptional()
  @IsDateString()
  public nextBillingDate?: string | null;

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
