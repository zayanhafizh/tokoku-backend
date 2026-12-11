import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { PermissionOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/permission-order-by-input.dto';

export class PaginatePermissionDto extends BasePaginationDto<'Permission'> {
  defaultOrderBy: PermissionOrderByInputDto[] = [
    { resource: 'asc' },
    { action: 'asc' },
  ];

  @IsOptional()
  @Type(() => PermissionOrderByInputDto)
  orderBy: PermissionOrderByInputDto[];
}
