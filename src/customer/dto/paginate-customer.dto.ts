import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { CustomerOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/customer-order-by-input.dto';

export class PaginateCustomerDto extends BasePaginationDto<'Customer'> {
  defaultOrderBy: CustomerOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => CustomerOrderByInputDto)
  orderBy: CustomerOrderByInputDto[];
}
