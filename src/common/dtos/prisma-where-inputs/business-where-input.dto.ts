import { Prisma, BusinessType } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaBoolFilter } from '../../decorators/prisma-validators/is-prisma-bool-filter.decorator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class BusinessWhereInputDto implements Prisma.BusinessWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public ownerId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public name?: string | Prisma.StringFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(BusinessType)
  public businessType?: BusinessType | Prisma.EnumBusinessTypeFilter;

  @IsOptional()
  @IsPrismaBoolFilter()
  public enableBooking?: boolean | Prisma.BoolFilter;

  @IsOptional()
  @IsPrismaBoolFilter()
  public enableStock?: boolean | Prisma.BoolFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
