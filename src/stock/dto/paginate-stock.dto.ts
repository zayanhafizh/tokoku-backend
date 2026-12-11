import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { StockOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/stock-order-by-input.dto';

export class PaginateStockDto extends BasePaginationDto<'Stock'> {
  defaultOrderBy: StockOrderByInputDto[] = [{ updatedAt: 'desc' }];

  @IsOptional()
  @Type(() => StockOrderByInputDto)
  orderBy: StockOrderByInputDto[];
}
