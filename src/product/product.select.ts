import { Prisma } from '@prisma/client';

export const selectProduct = {
  id: true,
  businessId: true,
  categoryId: true,
  sku: true,
  name: true,
  type: true,
  pricingUnit: true,
  price: true,
  costPrice: true,
  unit: true,
  durationMinutes: true,
  trackStock: true,
  category: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProductSelect;
