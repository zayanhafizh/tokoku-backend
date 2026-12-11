import { ClassTransformOptions, Type, TypeOptions } from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaNestedStringFilterDto } from './../../dtos/prisma-string-filter.dto';
import { ToPrismaGenericFilter } from './to-prisma-generic-filter.decorator';

export const IsPrismaNestedStringFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  const transformFn = ToPrismaGenericFilter(
    PrismaNestedStringFilterDto,
    options,
  );

  const typeFn = Type(() => PrismaNestedStringFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
