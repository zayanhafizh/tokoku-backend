import { Transform } from 'class-transformer';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email: string;

  @IsString()
  public password: string;
}
