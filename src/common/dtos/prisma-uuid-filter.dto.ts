import { Prisma } from '@prisma/client';
import { IsArray, IsIn, IsOptional, IsUUID } from 'class-validator';
import { IsPrismaNestedUUIDFilter } from '../decorators/prisma-validators/is-prisma-nested-uuid-filter.dto';
import { PrismaGenericFilter } from './../decorators/prisma-validators/to-prisma-generic-filter.decorator';

export class PrismaNestedUUIDFilterDto
  implements Prisma.NestedUuidFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsUUID()
  public contains?: string;

  @IsOptional()
  @IsUUID()
  public endsWith?: string;

  @IsOptional()
  @IsUUID()
  public equals?: string;

  @IsOptional()
  @IsUUID()
  public gt?: string;

  @IsOptional()
  @IsUUID()
  public gte?: string;

  @IsOptional()
  @IsArray()
  public in?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsUUID()
  public lt?: string;

  @IsOptional()
  @IsUUID()
  public lte?: string;

  @IsOptional()
  @IsPrismaNestedUUIDFilter()
  public not?: string | PrismaNestedUUIDFilterDto;

  @IsOptional()
  @IsArray()
  public notIn?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsUUID()
  public startsWith?: string;
}

export class PrismaUUIDFilterDto
  implements Prisma.StringFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsUUID()
  public contains?: string;

  @IsOptional()
  @IsUUID()
  public endsWith?: string;

  @IsOptional()
  @IsUUID()
  public equals?: string;

  @IsOptional()
  @IsUUID()
  public gt?: string;

  @IsOptional()
  @IsUUID()
  public gte?: string;

  @IsOptional()
  @IsArray()
  public in?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsUUID()
  public lt?: string;

  @IsOptional()
  @IsUUID()
  public lte?: string;

  @IsOptional()
  @IsIn(Object.values(Prisma.QueryMode))
  public mode?: Prisma.QueryMode;

  @IsOptional()
  @IsPrismaNestedUUIDFilter()
  public not?: string | PrismaNestedUUIDFilterDto;

  @IsOptional()
  @IsArray()
  public notIn?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsUUID()
  public startsWith?: string;
}
