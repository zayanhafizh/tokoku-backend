import { Prisma } from '@prisma/client';

export const selectCategory = {
  id: true,
  businessId: true,
  name: true,
  _count: {
    select: {
      listProduct: { where: { deletedAt: null } },
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CategorySelect;
