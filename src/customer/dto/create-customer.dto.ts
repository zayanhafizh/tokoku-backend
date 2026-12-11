import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCustomerDto {
  @IsUUID()
  public businessId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  public phone?: string;

  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email?: string;
}
