import { Prisma } from '@prisma/client';

export const selectBusiness = {
  id: true,
  ownerId: true,
  name: true,
  businessType: true,
  enableBooking: true,
  enableStock: true,
  owner: { select: { id: true, name: true, email: true } },
  _count: {
    select: {
      listStore: true,
      listProduct: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BusinessSelect;
