import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PermissionItemDto } from '../../permission/dto/permission-item.dto';

export class CreateRoleDto {
  @IsUUID()
  public businessId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  public name: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PermissionItemDto)
  public permissions?: PermissionItemDto[];
}
