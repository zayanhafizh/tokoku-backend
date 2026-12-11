import { Prisma, PermissionAction } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaEnumFilter } from '../../decorators/prisma-validators/is-prisma-enum-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';
import { ToArray } from '../../decorators/to-array.decorator';

export class PermissionWhereInputDto implements Prisma.PermissionWhereInput {
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public roleId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public resource?: string | Prisma.StringFilter;

  @IsOptional()
  @ToArray({ encloseArray: 'in', transformSingle: false })
  @IsPrismaEnumFilter(PermissionAction)
  public action?: PermissionAction | Prisma.EnumPermissionActionFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
