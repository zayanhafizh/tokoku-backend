import { RawRuleOf } from '@casl/ability';
import { createPrismaAbility } from '@casl/prisma';
import { Injectable } from '@nestjs/common';
import { PermissionAction } from '@prisma/client';
import { AuthContext, RolePermission } from '../auth/types/auth-context.type';
import { SUPER_ADMIN_SUBJECT } from '../role/system-role';
import { getScopeConditions, TenantScope } from './scope/scope-conditions';
import { AppAbility } from './types/ability.type';
import { Action } from './types/action.type';
import {
  GrantableSubjectName,
  grantableSubjectNames,
} from './types/subject.type';

const permissionActionMap: Record<PermissionAction, Action> = {
  [PermissionAction.MANAGE]: 'manage',
  [PermissionAction.CREATE]: 'create',
  [PermissionAction.READ]: 'read',
  [PermissionAction.UPDATE]: 'update',
  [PermissionAction.DELETE]: 'delete',
};

const isGrantableSubject = (value: string): value is GrantableSubjectName =>
  (grantableSubjectNames as readonly string[]).includes(value);

@Injectable()
export class CaslAbilityFactory {
  getRawRules({
    user,
    systemPermissions,
    ownedBusinesses,
    memberships,
  }: AuthContext): RawRuleOf<AppAbility>[] {
    const rawRules: RawRuleOf<AppAbility>[] = [
      {
        action: ['read', 'update'],
        subject: 'User',
        conditions: { id: user.id },
      },
      {
        action: 'create',
        subject: 'Business',
        conditions: { ownerId: user.id },
      },
    ];

    for (const { resource, action } of systemPermissions) {
      if (resource !== SUPER_ADMIN_SUBJECT && !isGrantableSubject(resource))
        continue;

      rawRules.push({ action: permissionActionMap[action], subject: resource });
    }

    for (const { businessId, storeIds, permissions } of ownedBusinesses) {
      const scope: TenantScope = { businessId, storeIds, isOwner: true };

      rawRules.push(...this.getScopedRules(permissions, scope));
    }

    for (const { businessId, storeId, permissions } of memberships) {
      const scope: TenantScope = {
        businessId,
        storeIds: [storeId],
        isOwner: false,
      };

      rawRules.push(
        { action: 'read', subject: 'Business', conditions: { id: businessId } },
        { action: 'read', subject: 'Store', conditions: { id: storeId } },
        ...this.getScopedRules(permissions, scope),
      );
    }

    return rawRules;
  }

  private getScopedRules(
    permissions: RolePermission[],
    scope: TenantScope,
  ): RawRuleOf<AppAbility>[] {
    return permissions.flatMap(({ resource, action }) =>
      isGrantableSubject(resource)
        ? [
            {
              action: permissionActionMap[action],
              subject: resource,
              conditions: getScopeConditions(resource, scope),
            },
          ]
        : [],
    );
  }

  createAbility(rawRules: RawRuleOf<AppAbility>[]) {
    return createPrismaAbility<AppAbility>(rawRules);
  }
}
