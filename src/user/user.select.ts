import { Prisma } from '@prisma/client';

export const selectUser = {
  id: true,
  name: true,
  email: true,
  phone: true,
  isActive: true,
  systemRoleId: true,
  systemRole: { select: { id: true, name: true, type: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export const selectManagedUser = {
  ...selectUser,
  listOwnedBusiness: {
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  },
  listStoreMember: {
    select: {
      id: true,
      store: {
        select: { id: true, name: true, business: { select: { name: true } } },
      },
      role: { select: { id: true, name: true } },
    },
  },
  _count: {
    select: {
      listOwnedBusiness: true,
      listStoreMember: true,
      listSaleAsCashier: true,
      listServiceProvider: true,
      listStockMovementCreated: true,
      listBookingCreated: true,
    },
  },
} satisfies Prisma.UserSelect;

export const selectUserProfile = {
  ...selectUser,
  listOwnedBusiness: {
    select: { id: true, name: true, businessType: true },
  },
  listStoreMember: {
    select: {
      id: true,
      store: { select: { id: true, name: true, businessId: true } },
      role: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.UserSelect;
