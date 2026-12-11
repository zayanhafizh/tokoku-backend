import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { SaleOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/sale-order-by-input.dto';

export class PaginateSaleDto extends BasePaginationDto<'Sale'> {
  defaultOrderBy: SaleOrderByInputDto[] = [{ createdAt: 'desc' }];

  @IsOptional()
  @Type(() => SaleOrderByInputDto)
  orderBy: SaleOrderByInputDto[];
}
