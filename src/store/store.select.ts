import { Prisma } from '@prisma/client';

export const selectStore = {
  id: true,
  businessId: true,
  name: true,
  address: true,
  phone: true,
  isActive: true,
  business: { select: { id: true, name: true, businessType: true } },
  _count: {
    select: {
      listStoreMember: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.StoreSelect;
