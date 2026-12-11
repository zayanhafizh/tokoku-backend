import { Prisma, PricingUnit, ProductType } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaBoolFilter } from '../../decorators/prisma-validators/is-prisma-bool-filter.decorator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaIntFilter } from '../../decorators/prisma-validators/is-prisma-int-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class ProductWhereInputDto implements Prisma.ProductWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public businessId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public categoryId?: string | Prisma.UuidNullableFilter | null;

  @IsOptional()
  @IsPrismaStringFilter()
  public sku?: string | Prisma.StringFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public name?: string | Prisma.StringFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(ProductType)
  public type?: ProductType | Prisma.EnumProductTypeFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(PricingUnit)
  public pricingUnit?: PricingUnit | Prisma.EnumPricingUnitFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public unit?: string | Prisma.StringNullableFilter | null;

  @IsOptional()
  @IsPrismaIntFilter()
  public durationMinutes?: number | Prisma.IntNullableFilter | null;

  @IsOptional()
  @IsPrismaBoolFilter()
  public trackStock?: boolean | Prisma.BoolFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
