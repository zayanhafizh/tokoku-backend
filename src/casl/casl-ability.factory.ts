import { RawRuleOf } from '@casl/ability';
import { createPrismaAbility } from '@casl/prisma';
import { Injectable } from '@nestjs/common';
import { PermissionAction } from '@prisma/client';
import { AuthContext } from '../auth/types/auth-context.type';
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

    if (user.isSuperAdmin) rawRules.push({ action: 'manage', subject: 'all' });

    for (const { businessId, storeIds } of ownedBusinesses) {
      const scope: TenantScope = { businessId, storeIds, isOwner: true };

      for (const subject of grantableSubjectNames) {
        rawRules.push({
          action: 'manage',
          subject,
          conditions: getScopeConditions(subject, scope),
        });
      }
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
      );

      for (const { resource, action } of permissions) {
        if (!isGrantableSubject(resource)) continue;

        rawRules.push({
          action: permissionActionMap[action],
          subject: resource,
          conditions: getScopeConditions(resource, scope),
        });
      }
    }

    return rawRules;
  }

  createAbility(rawRules: RawRuleOf<AppAbility>[]) {
    return createPrismaAbility<AppAbility>(rawRules);
  }
}
