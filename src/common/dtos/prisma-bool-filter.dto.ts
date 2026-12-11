import { Prisma } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { IsPrismaNestedBoolFilter } from '../decorators/prisma-validators/is-prisma-nested-bool-filter.decorator';
import { PrismaGenericFilter } from './../decorators/prisma-validators/to-prisma-generic-filter.decorator';

const toBoolean = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

export class PrismaNestedBoolFilterDto
  implements Prisma.NestedBoolFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => toBoolean(value))
  public equals?: boolean;

  @IsOptional()
  @IsPrismaNestedBoolFilter()
  public not?: boolean | Prisma.NestedBoolFilter;
}

export class PrismaBoolFilterDto
  implements Prisma.BoolFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => toBoolean(value))
  public equals?: boolean;

  @IsOptional()
  @IsPrismaNestedBoolFilter()
  public not?: boolean | Prisma.NestedBoolFilter;
}
