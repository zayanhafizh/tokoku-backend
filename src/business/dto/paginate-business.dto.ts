import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { BusinessOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/business-order-by-input.dto';

export class PaginateBusinessDto extends BasePaginationDto<'Business'> {
  defaultOrderBy: BusinessOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => BusinessOrderByInputDto)
  orderBy: BusinessOrderByInputDto[];
}
