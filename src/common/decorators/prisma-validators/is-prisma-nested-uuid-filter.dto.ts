import { ClassTransformOptions, Type, TypeOptions } from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaNestedUUIDFilterDto } from './../../dtos/prisma-uuid-filter.dto';
import { ToPrismaGenericFilter } from './to-prisma-generic-filter.decorator';

export const IsPrismaNestedUUIDFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = ToPrismaGenericFilter(PrismaNestedUUIDFilterDto, options);

  const typeFn = Type(() => PrismaNestedUUIDFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
