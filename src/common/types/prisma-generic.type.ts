import { Prisma, PrismaClient } from '@prisma/client';
import { BooleanValue, StringValue } from './utils.type';

export type CreateArg<M extends Prisma.ModelName> = Parameters<
  PrismaClient[Uncapitalize<M>]['create']
>[0];

export type FindManyArg<M extends Prisma.ModelName> = Parameters<
  PrismaClient[Uncapitalize<M>]['findMany']
>[0];

export type FindUniqueArg<M extends Prisma.ModelName> = Parameters<
  PrismaClient[Uncapitalize<M>]['findUnique']
>[0];

export type SelectInput<M extends Prisma.ModelName> = FindManyArg<M>['select'];

export type SelectInputField<M extends Prisma.ModelName> = Extract<
  keyof SelectInput<M>,
  string
>;

export type CreateInput<M extends Prisma.ModelName> = CreateArg<M>['data'];

export type CreateInputField<M extends Prisma.ModelName> = Extract<
  keyof CreateInput<M>,
  string
>;

export type FindManyWhereInput<M extends Prisma.ModelName> =
  FindManyArg<M>['where'];

export type FindUniqueWhereInput<M extends Prisma.ModelName> =
  FindUniqueArg<M>['where'];

export type FindManyWhereInputShape<M extends Prisma.ModelName> = BooleanValue<
  FindManyWhereInput<M>
>;

export type FindManyWhereInputPath<M extends Prisma.ModelName> = StringValue<
  FindManyWhereInput<M>
>;

export type OrderByInput<M extends Prisma.ModelName> =
  FindManyArg<M>['orderBy'];

export type OrderByInputShape<M extends Prisma.ModelName> = BooleanValue<
  OrderByInput<M>
>;

export type RelationFilter<T> = {
  is?: T;
  isNot?: T;
};

export type ListRelationFilter<T> = {
  every?: T;
  none?: T;
  some?: T;
};
