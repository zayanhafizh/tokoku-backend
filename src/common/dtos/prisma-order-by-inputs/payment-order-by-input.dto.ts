import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class PaymentOrderByInputDto
  implements Prisma.PaymentOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public method?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public amount?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public paidAt?: Prisma.SortOrder;
}
