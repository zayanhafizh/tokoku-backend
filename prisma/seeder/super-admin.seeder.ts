import { hash } from 'bcryptjs';
import { prisma } from './db';
import { DEMO_PASSWORD } from './demo.seeder';

export const SUPER_ADMIN_EMAIL = 'admin@tokoku.test';

export async function seedSuperAdmin() {
  await prisma.user.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    update: { isSuperAdmin: true },
    create: {
      name: 'Super Admin',
      email: SUPER_ADMIN_EMAIL,
      passwordHash: await hash(DEMO_PASSWORD, 10),
      isSuperAdmin: true,
    },
  });
}
