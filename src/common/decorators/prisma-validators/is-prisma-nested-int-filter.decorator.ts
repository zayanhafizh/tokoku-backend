import { ClassTransformOptions, Type, TypeOptions } from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaNestedIntFilterDto } from './../../dtos/prisma-int-filter.dto';
import { ToPrismaGenericFilter } from './to-prisma-generic-filter.decorator';

export const IsPrismaNestedIntFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = ToPrismaGenericFilter(PrismaNestedIntFilterDto, options);

  const typeFn = Type(() => PrismaNestedIntFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
