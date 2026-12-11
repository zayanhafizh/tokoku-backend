import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class ProductOrderByInputDto
  implements Prisma.ProductOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public sku?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public name?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public type?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public price?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
