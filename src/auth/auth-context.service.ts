import { CACHE_MANAGER, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, RoleType } from '@prisma/client';
import { Cache } from 'cache-manager';
import { PrismaService } from '../prisma/prisma.service';
import { AuthContext } from './types/auth-context.type';

const selectRolePermissions = {
  listPermission: { select: { resource: true, action: true } },
} satisfies Prisma.RoleSelect;

@Injectable()
export class AuthContextService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  private cacheKey(userId: string) {
    return `authContext:v2:${userId}`;
  }

  get(userId: string): Promise<AuthContext | null> {
    return this.cacheManager.wrap(
      this.cacheKey(userId),
      () => this.load(userId),
      this.config.get<number>('auth.cacheTtlMs'),
    );
  }

  private async load(userId: string): Promise<AuthContext | null> {
    const user = await this.prisma.user.findUnique({
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        systemRole: { select: selectRolePermissions },
        listOwnedBusiness: {
          select: {
            id: true,
            listStore: { select: { id: true } },
            listRole: {
              select: selectRolePermissions,
              where: { type: RoleType.OWNER },
              take: 1,
            },
          },
        },
        listStoreMember: {
          select: {
            storeId: true,
            roleId: true,
            store: { select: { businessId: true, isActive: true } },
            role: { select: selectRolePermissions },
          },
        },
      },
      where: { id: userId },
    });

    if (!user || !user.isActive) return null;

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      systemPermissions: user.systemRole?.listPermission ?? [],
      ownedBusinesses: user.listOwnedBusiness.map((business) => ({
        businessId: business.id,
        storeIds: business.listStore.map((store) => store.id),
        permissions: business.listRole[0]?.listPermission ?? [],
      })),
      memberships: user.listStoreMember
        .filter((member) => member.store.isActive)
        .map((member) => ({
          businessId: member.store.businessId,
          storeId: member.storeId,
          roleId: member.roleId,
          permissions: member.role.listPermission,
        })),
    };
  }

  async invalidate(userIds: string[]) {
    const uniqueUserIds = [...new Set(userIds)];

    await Promise.all(
      uniqueUserIds.map((userId) =>
        this.cacheManager.del(this.cacheKey(userId)),
      ),
    );
  }

  async invalidateRoleMembers(roleId: string) {
    const members = await this.prisma.storeMember.findMany({
      select: { userId: true },
      where: { roleId },
    });

    await this.invalidate(members.map((member) => member.userId));
  }

  async invalidateStoreMembers(storeId: string) {
    const store = await this.prisma.store.findUnique({
      select: {
        business: { select: { ownerId: true } },
        listStoreMember: { select: { userId: true } },
      },
      where: { id: storeId },
    });

    if (!store) return;

    await this.invalidate([
      store.business.ownerId,
      ...store.listStoreMember.map((member) => member.userId),
    ]);
  }
}
