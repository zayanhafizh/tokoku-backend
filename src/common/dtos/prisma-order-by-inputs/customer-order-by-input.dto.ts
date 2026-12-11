import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class CustomerOrderByInputDto
  implements Prisma.CustomerOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public name?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
