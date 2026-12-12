-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('SUPER_ADMIN', 'OWNER', 'CUSTOM');

-- AlterTable
ALTER TABLE "users" DROP COLUMN "is_super_admin",
ADD COLUMN     "system_role_id" UUID;

-- AlterTable
ALTER TABLE "role" ADD COLUMN     "type" "RoleType" NOT NULL DEFAULT 'CUSTOM',
ALTER COLUMN "business_id" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "users_system_role_id_idx" ON "users"("system_role_id");

-- CreateIndex
CREATE INDEX "role_business_id_type_idx" ON "role"("business_id", "type");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_system_role_id_fkey" FOREIGN KEY ("system_role_id") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

