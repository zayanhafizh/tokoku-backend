import { Prisma } from '@prisma/client';

export const selectStoreMember = {
  id: true,
  userId: true,
  storeId: true,
  roleId: true,
  user: { select: { id: true, name: true, email: true, phone: true } },
  store: { select: { id: true, name: true, businessId: true } },
  role: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.StoreMemberSelect;
