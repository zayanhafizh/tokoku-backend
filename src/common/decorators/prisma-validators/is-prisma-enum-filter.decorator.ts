import {
  ClassTransformOptions,
  TransformOptions,
  Type,
  TypeOptions,
} from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  ValidateNested,
  ValidationOptions,
} from 'class-validator';
import { ToArray } from '../to-array.decorator';
import {
  PrismaGenericFilter,
  ToPrismaGenericFilter,
} from './to-prisma-generic-filter.decorator';

export const IsPrismaEnumFilter = (
  entity: object,
  options?: ClassTransformOptions &
    TransformOptions &
    TypeOptions &
    ValidationOptions,
) => {
  options = {
    ...{ enableCircularCheck: true, enableImplicitConversion: true },
    ...options,
  };
  class PrismaEnumFilterDto implements PrismaGenericFilter {
    @IsOptional()
    @IsEnum(entity, options)
    equals?: typeof entity;

    @IsOptional()
    @IsEnum(entity, { each: true, ...options })
    @ToArray()
    in?: (typeof entity)[];

    @IsOptional()
    @IsEnum(entity, { each: true, ...options })
    @ToArray()
    notIn?: (typeof entity)[];

    @IsOptional()
    @IsEnum(entity, options)
    not?: typeof entity;
  }

  const transformFn = ToPrismaGenericFilter(PrismaEnumFilterDto, options);

  const typeFn = Type(() => PrismaEnumFilterDto, options);

  const validateNestedFn = ValidateNested(options);

  return (target, property) => {
    transformFn(target, property);
    typeFn(target, property);
    validateNestedFn(target, property);
  };
};
