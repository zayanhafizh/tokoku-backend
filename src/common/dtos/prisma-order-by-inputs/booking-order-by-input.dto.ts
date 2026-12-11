import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class BookingOrderByInputDto
  implements Prisma.BookingOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public startAt?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public endAt?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public nextBillingDate?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public status?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public createdAt?: Prisma.SortOrder;
}
