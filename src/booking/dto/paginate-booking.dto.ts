import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { BookingOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/booking-order-by-input.dto';

export class PaginateBookingDto extends BasePaginationDto<'Booking'> {
  defaultOrderBy: BookingOrderByInputDto[] = [{ startAt: 'desc' }];

  @IsOptional()
  @Type(() => BookingOrderByInputDto)
  orderBy: BookingOrderByInputDto[];
}
