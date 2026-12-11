import { Prisma } from '@prisma/client';
import {
  ClassConstructor,
  ClassTransformOptions,
  plainToInstance,
  Transform,
} from 'class-transformer';
import { isArray, isObject } from 'class-validator';

export interface PrismaGenericFilter<T = any> {
  equals?: any;
  in?: Prisma.Enumerable<T>;
}

export const ToPrismaGenericFilter = (
  dtoClass: ClassConstructor<PrismaGenericFilter>,
  options?: ClassTransformOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = Transform(({ value }) => {
    const plainObject = isObject(value)
      ? value
      : isArray(value)
      ? { in: value }
      : { equals: value };

    return plainToInstance(dtoClass, plainObject, options);
  }, options);

  return (target, property) => {
    transformFn(target, property);
  };
};
