import { Prisma, RoleType } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';

export class RoleWhereInputDto implements Prisma.RoleWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public businessId?: string | Prisma.UuidNullableFilter | null;

  @IsOptional()
  @IsPrismaStringFilter()
  public name?: string | Prisma.StringFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(RoleType)
  public type?: RoleType | Prisma.EnumRoleTypeFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
