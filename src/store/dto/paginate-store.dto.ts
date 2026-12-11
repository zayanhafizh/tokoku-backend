import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { StoreOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/store-order-by-input.dto';

export class PaginateStoreDto extends BasePaginationDto<'Store'> {
  defaultOrderBy: StoreOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => StoreOrderByInputDto)
  orderBy: StoreOrderByInputDto[];
}
