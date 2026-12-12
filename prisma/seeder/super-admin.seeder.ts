import { RoleType } from '@prisma/client';
import { hash } from 'bcryptjs';
import {
  SUPER_ADMIN_ROLE_NAME,
  superAdminRolePermissions,
} from '../../src/role/system-role';
import { prisma } from './db';
import { DEMO_PASSWORD } from './demo.seeder';

export const SUPER_ADMIN_EMAIL = 'admin@tokoku.test';

async function upsertSuperAdminRole() {
  const existing = await prisma.role.findFirst({
    select: { id: true },
    where: { type: RoleType.SUPER_ADMIN },
  });

  const role = existing
    ? await prisma.role.update({
        where: { id: existing.id },
        data: { name: SUPER_ADMIN_ROLE_NAME, businessId: null },
      })
    : await prisma.role.create({
        data: { name: SUPER_ADMIN_ROLE_NAME, type: RoleType.SUPER_ADMIN },
      });

  await prisma.permission.createMany({
    data: superAdminRolePermissions.map((permission) => ({
      ...permission,
      roleId: role.id,
    })),
    skipDuplicates: true,
  });

  return role;
}

export async function seedSuperAdmin() {
  const role = await upsertSuperAdminRole();

  await prisma.user.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    update: { systemRoleId: role.id },
    create: {
      name: 'Super Admin',
      email: SUPER_ADMIN_EMAIL,
      passwordHash: await hash(DEMO_PASSWORD, 10),
      systemRoleId: role.id,
    },
  });
}
