import { ClassTransformOptions, Type, TypeOptions } from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaStringFilterDto } from './../../dtos/prisma-string-filter.dto';
import { ToPrismaGenericFilter } from './to-prisma-generic-filter.decorator';

export const IsPrismaStringFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = ToPrismaGenericFilter(PrismaStringFilterDto, options);

  const typeFn = Type(() => PrismaStringFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
