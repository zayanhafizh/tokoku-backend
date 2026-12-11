import { IsUUID } from 'class-validator';
import { PermissionItemDto } from './permission-item.dto';

export class CreatePermissionDto extends PermissionItemDto {
  @IsUUID()
  public roleId: string;
}
