import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  public currentPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  public newPassword: string;
}
