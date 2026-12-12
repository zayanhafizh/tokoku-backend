import { IsBoolean, IsOptional, IsUUID } from 'class-validator';
import { RegisterDto } from '../../auth/dto/register.dto';

export class CreateUserDto extends RegisterDto {
  @IsOptional()
  @IsBoolean()
  public isActive?: boolean;

  @IsOptional()
  @IsUUID()
  public systemRoleId?: string | null;
}
