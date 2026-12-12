import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsOptional, IsUUID } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';

export class AdminUpdateUserDto extends UpdateUserDto {
  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email?: string;

  @IsOptional()
  @IsBoolean()
  public isActive?: boolean;

  @IsOptional()
  @IsUUID()
  public systemRoleId?: string | null;
}
