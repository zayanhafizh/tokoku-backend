import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class StockMovementOrderByInputDto
  implements Prisma.StockMovementOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public type?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public quantity?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
