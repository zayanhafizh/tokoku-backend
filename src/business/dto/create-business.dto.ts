import { BusinessType } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateBusinessDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @IsEnum(BusinessType)
  public businessType: BusinessType;

  @IsOptional()
  @IsBoolean()
  public enableBooking?: boolean;

  @IsOptional()
  @IsBoolean()
  public enableStock?: boolean;
}
