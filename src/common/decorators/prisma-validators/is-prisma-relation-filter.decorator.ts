import {
  ClassConstructor,
  ClassTransformOptions,
  plainToInstance,
  Transform,
  Type,
  TypeHelpOptions,
  TypeOptions,
} from 'class-transformer';
import {
  isObject,
  IsOptional,
  ValidateNested,
  ValidationOptions,
} from 'class-validator';
import { TransformOptions } from 'stream';

export const IsPrismaRelationFilter = (
  typeFunction: (typeOptions: TypeHelpOptions) => ClassConstructor<any>,
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };

  class PrismaRelationFilter {
    @Type(typeFunction)
    @ValidateNested(options)
    @IsOptional(options)
    is: ClassConstructor<any>;

    @Type(typeFunction)
    @ValidateNested(options)
    @IsOptional(options)
    isNot: ClassConstructor<any>;
  }

  const transformFn = Transform(({ value }) => {
    const isRelationFilter =
      isObject(value) &&
      Object.keys(value).some((key) => ['is', 'isNot'].includes(key));

    const plainObject = isRelationFilter ? value : { is: value };
    return plainToInstance(PrismaRelationFilter, plainObject, options);
  }, options);

  const typeFn = Type(() => PrismaRelationFilter, options);

  const validateNestedFn = ValidateNested(options);

  return (target: any, propertyKey: string) => {
    transformFn(target, propertyKey);
    typeFn(target, propertyKey);
    validateNestedFn(target, propertyKey);
  };
};
