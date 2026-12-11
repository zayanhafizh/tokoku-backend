import { Prisma } from '@prisma/client';

export const selectBookingResource = {
  id: true,
  storeId: true,
  productId: true,
  providerId: true,
  type: true,
  name: true,
  capacity: true,
  priceOverride: true,
  durationOverride: true,
  isActive: true,
  store: { select: { id: true, name: true } },
  product: {
    select: {
      id: true,
      name: true,
      price: true,
      pricingUnit: true,
      durationMinutes: true,
    },
  },
  provider: { select: { id: true, displayName: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BookingResourceSelect;
