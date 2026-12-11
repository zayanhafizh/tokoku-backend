import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class ServiceProviderOrderByInputDto
  implements Prisma.ServiceProviderOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public displayName?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public isActive?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
