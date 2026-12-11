import {
  ClassConstructor,
  ClassTransformOptions,
  plainToInstance,
  Transform,
  Type,
  TypeHelpOptions,
  TypeOptions,
} from 'class-transformer';
import { IsOptional, ValidateNested, ValidationOptions } from 'class-validator';
import { TransformOptions } from 'stream';

export const IsPrismaListRelationFilter = (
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
  class PrismaListRelationFilterDto {
    @IsOptional()
    @ValidateNested()
    @Type(typeFunction)
    every?: typeof typeFunction;

    @IsOptional()
    @ValidateNested()
    @Type(typeFunction)
    none?: typeof typeFunction;

    @IsOptional()
    @ValidateNested()
    @Type(typeFunction)
    some?: typeof typeFunction;
  }

  const transformFn = Transform(({ value }) =>
    plainToInstance(PrismaListRelationFilterDto, value, options),
  );

  const typeFn = Type(() => PrismaListRelationFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target: any, propertyKey: string) => {
    transformFn(target, propertyKey);
    typeFn(target, propertyKey);
    validateNestedFn(target, propertyKey);
  };
};
