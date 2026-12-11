import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { ServiceProviderOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/service-provider-order-by-input.dto';

export class PaginateServiceProviderDto extends BasePaginationDto<'ServiceProvider'> {
  defaultOrderBy: ServiceProviderOrderByInputDto[] = [{ displayName: 'asc' }];

  @IsOptional()
  @Type(() => ServiceProviderOrderByInputDto)
  orderBy: ServiceProviderOrderByInputDto[];
}
