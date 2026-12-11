import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  public phone?: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  public password: string;
}
