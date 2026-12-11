import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class StoreMemberOrderByInputDto
  implements Prisma.StoreMemberOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
