import { IsOptional, IsString, MaxLength } from 'class-validator';
import { RoleWhereInputDto } from '../../common/dtos/prisma-where-inputs/role-where-input.dto';

export class FindManyRoleDto extends RoleWhereInputDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  public search?: string;
}
