import { prisma } from './db';
import { seedDemo } from './demo.seeder';
import { seedSuperAdmin } from './super-admin.seeder';

(async () => {
  await seedSuperAdmin();
  await seedDemo();
})()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
