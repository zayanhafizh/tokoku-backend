import { Prisma } from '@prisma/client';
import { IsArray, IsIn, IsOptional, IsString } from 'class-validator';
import { IsPrismaNestedStringFilter } from '../decorators/prisma-validators/is-prisma-nested-string-filter.decorator';
import { PrismaGenericFilter } from './../decorators/prisma-validators/to-prisma-generic-filter.decorator';

export class PrismaNestedStringFilterDto
  implements Prisma.NestedStringFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsString()
  public contains?: string;

  @IsOptional()
  @IsString()
  public endsWith?: string;

  @IsOptional()
  @IsString()
  public equals?: string;

  @IsOptional()
  @IsString()
  public gt?: string;

  @IsOptional()
  @IsString()
  public gte?: string;

  @IsOptional()
  @IsArray()
  public in?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsString()
  public lt?: string;

  @IsOptional()
  @IsString()
  public lte?: string;

  @IsOptional()
  @IsPrismaNestedStringFilter()
  public not?: string | PrismaNestedStringFilterDto;

  @IsOptional()
  @IsArray()
  public notIn?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsString()
  public startsWith?: string;
}

export class PrismaStringFilterDto
  implements Prisma.StringFilter, PrismaGenericFilter
{
  @IsOptional()
  @IsString()
  public contains?: string;

  @IsOptional()
  @IsString()
  public endsWith?: string;

  @IsOptional()
  @IsString()
  public equals?: string;

  @IsOptional()
  @IsString()
  public gt?: string;

  @IsOptional()
  @IsString()
  public gte?: string;

  @IsOptional()
  @IsArray()
  public in?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsString()
  public lt?: string;

  @IsOptional()
  @IsString()
  public lte?: string;

  @IsOptional()
  @IsIn(Object.values(Prisma.QueryMode))
  public mode?: Prisma.QueryMode;

  @IsOptional()
  @IsPrismaNestedStringFilter()
  public not?: string | PrismaNestedStringFilterDto;

  @IsOptional()
  @IsArray()
  public notIn?: Prisma.Enumerable<string>;

  @IsOptional()
  @IsString()
  public startsWith?: string;
}
