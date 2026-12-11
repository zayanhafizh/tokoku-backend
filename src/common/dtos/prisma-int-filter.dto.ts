import { Prisma } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';
import { IsPrismaNestedIntFilter } from '../decorators/prisma-validators/is-prisma-nested-int-filter.decorator';
import { PrismaGenericFilter } from './../decorators/prisma-validators/to-prisma-generic-filter.decorator';

export class PrismaNestedIntFilterDto
  implements Prisma.NestedIntFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsInt()
  public equals?: number;

  @IsOptional()
  @IsInt()
  public gt?: number;

  @IsOptional()
  @IsInt()
  public gte?: number;

  @IsOptional()
  @IsInt({ each: true })
  @Transform(({ value }) => value.map((val) => parseInt(val)))
  public in?: Prisma.Enumerable<number>;

  @IsOptional()
  @IsInt()
  public lt?: number;

  @IsOptional()
  @IsInt()
  public lte?: number;

  @IsOptional()
  @IsPrismaNestedIntFilter()
  public not?: number | Prisma.NestedIntFilter;

  @IsOptional()
  @IsInt({ each: true })
  @Transform(({ value }) => value.map((val) => parseInt(val)))
  public notIn?: Prisma.Enumerable<number>;
}

export class PrismaIntFilterDto
  implements Prisma.IntFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsInt()
  public equals?: number;

  @IsOptional()
  @IsInt()
  public gt?: number;

  @IsOptional()
  @IsInt()
  public gte?: number;

  @IsOptional()
  @IsInt({ each: true })
  @Transform(({ value }) => value.map((val) => parseInt(val)))
  public in?: Prisma.Enumerable<number>;

  @IsOptional()
  @IsInt()
  public lt?: number;

  @IsOptional()
  @IsInt()
  public lte?: number;

  @IsOptional()
  @IsPrismaNestedIntFilter()
  public not?: number | Prisma.NestedIntFilter;

  @IsOptional()
  @IsInt({ each: true })
  @Transform(({ value }) => value.map((val) => parseInt(val)))
  public notIn?: Prisma.Enumerable<number>;
}
