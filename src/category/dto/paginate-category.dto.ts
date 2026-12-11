import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { CategoryOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/category-order-by-input.dto';

export class PaginateCategoryDto extends BasePaginationDto<'Category'> {
  defaultOrderBy: CategoryOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => CategoryOrderByInputDto)
  orderBy: CategoryOrderByInputDto[];
}
