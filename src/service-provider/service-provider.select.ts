import { Prisma } from '@prisma/client';

export const selectServiceProvider = {
  id: true,
  storeId: true,
  userId: true,
  displayName: true,
  isActive: true,
  store: { select: { id: true, name: true } },
  user: { select: { id: true, name: true, email: true } },
  listProviderSchedule: {
    select: { id: true, dayOfWeek: true, startTime: true, endTime: true },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ServiceProviderSelect;
