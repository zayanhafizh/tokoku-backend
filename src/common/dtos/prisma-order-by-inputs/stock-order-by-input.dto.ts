import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class StockOrderByInputDto
  implements Prisma.StockOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public quantity?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public minQuantity?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public updatedAt?: Prisma.SortOrder;
}
