import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { ProductOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/product-order-by-input.dto';

export class PaginateProductDto extends BasePaginationDto<'Product'> {
  defaultOrderBy: ProductOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => ProductOrderByInputDto)
  orderBy: ProductOrderByInputDto[];
}
