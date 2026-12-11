import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { StockMovementOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/stock-movement-order-by-input.dto';

export class PaginateStockMovementDto extends BasePaginationDto<'StockMovement'> {
  defaultOrderBy: StockMovementOrderByInputDto[] = [{ createdAt: 'desc' }];

  @IsOptional()
  @Type(() => StockMovementOrderByInputDto)
  orderBy: StockMovementOrderByInputDto[];
}
