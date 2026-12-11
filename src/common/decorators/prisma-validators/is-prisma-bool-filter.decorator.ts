import {
  ClassTransformOptions,
  plainToInstance,
  Transform,
  Type,
  TypeOptions,
} from 'class-transformer';
import { ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';
import { PrismaBoolFilterDto } from './../../dtos/prisma-bool-filter.dto';

const toBoolean = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

export const IsPrismaBoolFilter = (
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };

  const transformFn = Transform(({ value }) => {
    const parsed = toBoolean(value);
    const plainObject =
      typeof value === 'object' && value !== null
        ? value
        : parsed !== undefined
        ? { equals: parsed }
        : value;

    return plainToInstance(PrismaBoolFilterDto, plainObject, options);
  }, options);

  const typeFn = Type(() => PrismaBoolFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
