import { Prisma } from '@prisma/client';

export const selectCustomer = {
  id: true,
  businessId: true,
  name: true,
  phone: true,
  email: true,
  _count: {
    select: {
      listSale: true,
      listBooking: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CustomerSelect;
