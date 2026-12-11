import { Prisma, BookingStatus, DepositStatus } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class BookingWhereInputDto implements Prisma.BookingWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public storeId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public customerId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public bookingResourceId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public createdById?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public startAt?: string | Date | Prisma.DateTimeFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public endAt?: string | Date | Prisma.DateTimeFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public nextBillingDate?: string | Date | Prisma.DateTimeNullableFilter | null;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(DepositStatus)
  public depositStatus?: DepositStatus | Prisma.EnumDepositStatusFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(BookingStatus)
  public status?: BookingStatus | Prisma.EnumBookingStatusFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public notes?: string | Prisma.StringNullableFilter | null;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
