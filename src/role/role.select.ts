import { Prisma } from '@prisma/client';

export const selectRole = {
  id: true,
  businessId: true,
  business: { select: { id: true, name: true } },
  name: true,
  type: true,
  listPermission: {
    select: { id: true, resource: true, action: true },
    orderBy: [{ resource: 'asc' }, { action: 'asc' }],
  },
  _count: {
    select: {
      listStoreMember: true,
      listSystemUser: true,
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RoleSelect;
