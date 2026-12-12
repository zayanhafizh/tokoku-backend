import { PermissionAction } from '@prisma/client';

export type RolePermission = { resource: string; action: PermissionAction };

export type AuthContext = {
  user: {
    id: string;
    name: string;
    email: string;
  };
  systemPermissions: RolePermission[];
  ownedBusinesses: {
    businessId: string;
    storeIds: string[];
    permissions: RolePermission[];
  }[];
  memberships: {
    businessId: string;
    storeId: string;
    roleId: string;
    permissions: RolePermission[];
  }[];
};
