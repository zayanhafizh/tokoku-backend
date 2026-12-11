import { ClassTransformOptions, Type, TypeOptions } from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaUUIDFilterDto } from './../../dtos/prisma-uuid-filter.dto';
import { ToPrismaGenericFilter } from './to-prisma-generic-filter.decorator';

export const IsPrismaUUIDFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = ToPrismaGenericFilter(PrismaUUIDFilterDto, options);

  const typeFn = Type(() => PrismaUUIDFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
