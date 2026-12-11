import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class BusinessOrderByInputDto
  implements Prisma.BusinessOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public name?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public businessType?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
