import { Prisma } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  Allow,
  IsInt,
  IsOptional,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { OrderByInput } from './../types/prisma-generic.type';

export abstract class BasePaginationDto<M extends Prisma.ModelName> {
  @ValidateNested({ each: true })
  abstract orderBy: OrderByInput<M>[];

  @Allow()
  abstract defaultOrderBy: OrderByInput<M>[];

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Transform(({ value }) => parseInt(value))
  page = 1;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Transform(({ value }) => {
    const intval = parseInt(value);
    return Math.min(intval, 100);
  })
  perPage = 20;

  get prismaOrderByParam() {
    if (!this.orderBy) return this.defaultOrderBy || [];
    const orderByArray = Array.isArray(this.orderBy)
      ? this.orderBy
      : [this.orderBy];
    if (orderByArray.length === 0) return this.defaultOrderBy || [];
    const filtered = orderByArray.filter((ob) => Object.keys(ob).length > 0);
    return filtered.length ? filtered : this.defaultOrderBy;
  }

  get prismaTakeParam(): number {
    return this.perPage;
  }

  get prismaSkipParam(): number {
    return (this.page - 1) * this.perPage;
  }
}
