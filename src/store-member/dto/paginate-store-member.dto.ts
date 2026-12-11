import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { StoreMemberOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/store-member-order-by-input.dto';

export class PaginateStoreMemberDto extends BasePaginationDto<'StoreMember'> {
  defaultOrderBy: StoreMemberOrderByInputDto[] = [{ createdAt: 'asc' }];

  @IsOptional()
  @Type(() => StoreMemberOrderByInputDto)
  orderBy: StoreMemberOrderByInputDto[];
}
