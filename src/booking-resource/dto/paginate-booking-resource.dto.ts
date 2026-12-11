import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { BookingResourceOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/booking-resource-order-by-input.dto';

export class PaginateBookingResourceDto extends BasePaginationDto<'BookingResource'> {
  defaultOrderBy: BookingResourceOrderByInputDto[] = [{ name: 'asc' }];

  @IsOptional()
  @Type(() => BookingResourceOrderByInputDto)
  orderBy: BookingResourceOrderByInputDto[];
}
