import { GrantableSubjectName } from '../types/subject.type';

export type TenantScope = {
  businessId: string;
  storeIds: string[];
  isOwner: boolean;
};

export const storeScopedSubjects = [
  'StoreMember',
  'Stock',
  'Sale',
  'ServiceProvider',
  'BookingResource',
  'Booking',
] as const;

export const businessScopedSubjects = [
  'Role',
  'Category',
  'Product',
  'Customer',
] as const;

export const storeParentRelation = {
  StockMovement: 'stock',
  SaleItem: 'sale',
  Payment: 'sale',
  ProviderSchedule: 'provider',
} as const;

export type StoreScopedSubject = (typeof storeScopedSubjects)[number];
export type BusinessScopedSubject = (typeof businessScopedSubjects)[number];
export type StoreChildSubject = keyof typeof storeParentRelation;

const isIn = <T extends readonly string[]>(
  list: T,
  value: string,
): value is T[number] => list.includes(value);

// Kondisi memakai kolom FK langsung (storeId / businessId) agar rule yang sama
// bisa dicek in-memory saat create (lihat build*ScopeProbe) dan juga diubah
// menjadi Prisma WhereInput lewat accessibleBy.
export function getScopeConditions(
  subject: GrantableSubjectName,
  { businessId, storeIds, isOwner }: TenantScope,
): Record<string, unknown> {
  if (subject === 'Business') return { id: businessId };

  if (subject === 'Store')
    return isOwner ? { businessId } : { id: { in: storeIds } };

  if (subject === 'Permission') return { role: { is: { businessId } } };

  if (isIn(businessScopedSubjects, subject)) return { businessId };

  if (isIn(storeScopedSubjects, subject)) return { storeId: { in: storeIds } };

  const relation = storeParentRelation[subject as StoreChildSubject];

  return { [relation]: { is: { storeId: { in: storeIds } } } };
}

export function buildStoreScopeProbe(
  subject: StoreScopedSubject | StoreChildSubject,
  storeId: string,
): Record<string, unknown> {
  const relation = storeParentRelation[subject as StoreChildSubject];

  return relation ? { [relation]: { storeId } } : { storeId };
}

export function buildBusinessScopeProbe(
  subject: BusinessScopedSubject | 'Store' | 'Permission',
  businessId: string,
): Record<string, unknown> {
  if (subject === 'Permission') return { role: { businessId } };

  return { businessId };
}
