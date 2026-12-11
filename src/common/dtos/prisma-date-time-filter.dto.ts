import { Prisma } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsDate, IsOptional } from 'class-validator';
import { IsPrismaNestedDateTimeFilter } from '../decorators/prisma-validators/is-prisma-nested-date-time-filter.decorator';
import { PrismaGenericFilter } from './../decorators/prisma-validators/to-prisma-generic-filter.decorator';

export class PrismaNestedDateTimeFilterDto
  implements Prisma.NestedDateTimeFilter, PrismaGenericFilter
{
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public equals?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public gt?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public gte?: string | Date;

  @IsOptional()
  @IsArray()
  @Type(() => Date)
  @IsDate({ each: true })
  public in?: Prisma.Enumerable<Date> | Prisma.Enumerable<string>;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public lt?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public lte?: string | Date;

  @IsOptional()
  @IsPrismaNestedDateTimeFilter()
  public not?: string | Date | Prisma.NestedDateTimeFilter;

  @IsOptional()
  @IsArray()
  @Type(() => Date)
  @IsDate({ each: true })
  public notIn?: Prisma.Enumerable<Date> | Prisma.Enumerable<string>;
}

export class PrismaDateTimeFilterDto
  implements Prisma.DateTimeFilter, PrismaGenericFilter
{
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public equals?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public gt?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public gte?: string | Date;

  @IsOptional()
  @IsArray()
  @Type(() => Date)
  @IsDate({ each: true })
  public in?: Prisma.Enumerable<Date> | Prisma.Enumerable<string>;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public lt?: string | Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  public lte?: string | Date;

  @IsOptional()
  @IsPrismaNestedDateTimeFilter()
  public not?: string | Date | Prisma.NestedDateTimeFilter;

  @IsOptional()
  @IsArray()
  @Type(() => Date)
  @IsDate({ each: true })
  public notIn?: Prisma.Enumerable<Date> | Prisma.Enumerable<string>;
}
