import { Prisma } from '@prisma/client';

export const selectProviderSchedule = {
  id: true,
  providerId: true,
  dayOfWeek: true,
  startTime: true,
  endTime: true,
  provider: { select: { id: true, displayName: true, storeId: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProviderScheduleSelect;
