import { Prisma, PaymentMethod } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class PaymentWhereInputDto implements Prisma.PaymentWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public saleId?: string | Prisma.UuidFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(PaymentMethod)
  public method?: PaymentMethod | Prisma.EnumPaymentMethodFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public reference?: string | Prisma.StringNullableFilter | null;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public paidAt?: string | Date | Prisma.DateTimeFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
