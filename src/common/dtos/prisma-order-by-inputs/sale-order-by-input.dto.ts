import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class SaleOrderByInputDto
  implements Prisma.SaleOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public invoiceNo?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public total?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public status?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
