import { Prisma } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaBoolFilter } from '../../decorators/prisma-validators/is-prisma-bool-filter.decorator';
import { IsPrismaDateTimeFilter } from '../../decorators/prisma-validators/is-prisma-date-time-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';

export class ServiceProviderWhereInputDto
  implements Prisma.ServiceProviderWhereInput
{
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public storeId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public userId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public displayName?: string | Prisma.StringFilter;

  @IsOptional()
  @IsPrismaBoolFilter()
  public isActive?: boolean | Prisma.BoolFilter;

  @IsOptional()
  @IsPrismaDateTimeFilter()
  public createdAt?: string | Date | Prisma.DateTimeFilter;
}
