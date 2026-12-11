import { Prisma } from '@prisma/client';
import { IsOptional } from 'class-validator';
import { IsPrismaIntFilter } from '../../decorators/prisma-validators/is-prisma-int-filter.decorator';
import { IsPrismaStringFilter } from '../../decorators/prisma-validators/is-prisma-string-filter.decorator';
import { IsPrismaUUIDFilter } from '../../decorators/prisma-validators/is-prisma-uuid-filter.decorator';

export class ProviderScheduleWhereInputDto
  implements Prisma.ProviderScheduleWhereInput
{
  @IsOptional()
  @IsPrismaUUIDFilter()
  public id?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaUUIDFilter()
  public providerId?: string | Prisma.UuidFilter;

  @IsOptional()
  @IsPrismaIntFilter()
  public dayOfWeek?: number | Prisma.IntFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public startTime?: string | Prisma.StringFilter;

  @IsOptional()
  @IsPrismaStringFilter()
  public endTime?: string | Prisma.StringFilter;
}
