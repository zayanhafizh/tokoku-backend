import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { RoleOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/role-order-by-input.dto';

export class PaginateRoleDto extends BasePaginationDto<'Role'> {
  defaultOrderBy: RoleOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => RoleOrderByInputDto)
  orderBy: RoleOrderByInputDto[];
}
