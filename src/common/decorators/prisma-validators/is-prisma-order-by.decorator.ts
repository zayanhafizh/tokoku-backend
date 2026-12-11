import { Prisma } from '@prisma/client';
import { IsIn, IsOptional } from 'class-validator';

export const IsPrismaOrderBy = () => {
  const isOptionalFn = IsOptional();
  const isInFn = IsIn(Object.values(Prisma.SortOrder));

  return (target: any, key: any) => {
    isOptionalFn(target, key);
    isInFn(target, key);
  };
};
