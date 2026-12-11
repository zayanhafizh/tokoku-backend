import { Prisma, StockMovementType } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class StockMovementWhereInputDto
  implements Prisma.StockMovementWhereInput
{
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public stockId?: string | Prisma.UuidFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(StockMovementType)
  public type?: StockMovementType | Prisma.EnumStockMovementTypeFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public referenceId?: string | Prisma.UuidNullableFilter | null;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public createdById?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public note?: string | Prisma.StringNullableFilter | null;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
