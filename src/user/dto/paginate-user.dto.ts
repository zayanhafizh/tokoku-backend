import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { UserOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/user-order-by-input.dto';

export class PaginateUserDto extends BasePaginationDto<'User'> {
  defaultOrderBy: UserOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => UserOrderByInputDto)
  orderBy: UserOrderByInputDto[];
}
