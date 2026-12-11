import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { ProviderScheduleOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/provider-schedule-order-by-input.dto';

export class PaginateProviderScheduleDto extends BasePaginationDto<'ProviderSchedule'> {
  defaultOrderBy: ProviderScheduleOrderByInputDto[] = [
    { dayOfWeek: 'asc' },
    { startTime: 'asc' },
  ];

  @IsOptional()
  @Type(() => ProviderScheduleOrderByInputDto)
  orderBy: ProviderScheduleOrderByInputDto[];
}
