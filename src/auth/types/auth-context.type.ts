import { PermissionAction } from '@prisma/client';

export type AuthContext = {
  user: {
    id: string;
    name: string;
    email: string;
    isSuperAdmin: boolean;
  };
  ownedBusinesses: {
    businessId: string;
    storeIds: string[];
  }[];
  memberships: {
    businessId: string;
    storeId: string;
    roleId: string;
    permissions: { resource: string; action: PermissionAction }[];
  }[];
};
