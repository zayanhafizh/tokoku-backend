import { RoleType } from '@prisma/client';
import {
  OWNER_ROLE_NAME,
  ownerRolePermissions,
} from '../../src/role/system-role';
import { prisma } from './db';

export async function seedOwnerRoles() {
  const listBusiness = await prisma.business.findMany({
    select: {
      id: true,
      listRole: { select: { id: true }, where: { type: RoleType.OWNER } },
    },
  });

  for (const business of listBusiness) {
    const role =
      business.listRole[0] ??
      (await prisma.role.create({
        select: { id: true },
        data: {
          businessId: business.id,
          name: OWNER_ROLE_NAME,
          type: RoleType.OWNER,
        },
      }));

    await prisma.permission.createMany({
      data: ownerRolePermissions.map((permission) => ({
        ...permission,
        roleId: role.id,
      })),
      skipDuplicates: true,
    });
  }
}
