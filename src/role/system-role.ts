import { PermissionAction } from '@prisma/client';
import { grantableSubjectNames } from '../casl/types/subject.type';

export const SUPER_ADMIN_ROLE_NAME = 'Super Admin';

export const OWNER_ROLE_NAME = 'Pemilik';

export const SUPER_ADMIN_SUBJECT = 'all';

export const superAdminRolePermissions = [
  { resource: SUPER_ADMIN_SUBJECT, action: PermissionAction.MANAGE },
];

export const ownerRolePermissions = grantableSubjectNames.map((resource) => ({
  resource,
  action: PermissionAction.MANAGE,
}));
