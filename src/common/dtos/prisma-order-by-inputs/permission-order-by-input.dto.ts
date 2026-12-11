import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class PermissionOrderByInputDto
  implements Prisma.PermissionOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public resource?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public action?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
