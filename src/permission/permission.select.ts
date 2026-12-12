import { Prisma } from '@prisma/client';

export const selectPermission = {
  id: true,
  roleId: true,
  resource: true,
  action: true,
  role: { select: { id: true, name: true, businessId: true, type: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PermissionSelect;
