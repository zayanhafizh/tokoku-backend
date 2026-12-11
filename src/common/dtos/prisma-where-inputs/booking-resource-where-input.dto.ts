import { Prisma, BookingResourceType } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaBoolFilter } from '../../decorators/prisma-validators/is-prisma-bool-filter.decorator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaIntFilter } from '../../decorators/prisma-validators/is-prisma-int-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class BookingResourceWhereInputDto
  implements Prisma.BookingResourceWhereInput
{
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public storeId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public productId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public providerId?: string | Prisma.UuidNullableFilter | null;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(BookingResourceType)
  public type?: BookingResourceType | Prisma.EnumBookingResourceTypeFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public name?: string | Prisma.StringFilter;

  @IsOptional()
  @IsPrismaIntFilter()
  public capacity?: number | Prisma.IntFilter;

  @IsOptional()
  @IsPrismaIntFilter()
  public durationOverride?: number | Prisma.IntNullableFilter | null;

  @IsOptional()
  @IsPrismaBoolFilter()
  public isActive?: boolean | Prisma.BoolFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
