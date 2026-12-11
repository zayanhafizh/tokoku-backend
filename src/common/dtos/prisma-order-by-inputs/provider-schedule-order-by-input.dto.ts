import { Prisma } from '@prisma/client';
import { IsPrismaOrderBy } from '../../decorators/prisma-validators/is-prisma-order-by.decorator';

export class ProviderScheduleOrderByInputDto
  implements Prisma.ProviderScheduleOrderByWithRelationInput
{
  @IsPrismaOrderBy()
  public dayOfWeek?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public startTime?: Prisma.SortOrder;

  @IsPrismaOrderBy()
  public endTime?: Prisma.SortOrder;
}
