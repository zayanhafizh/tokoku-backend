import { Prisma } from '@prisma/client';

export const selectStock = {
  id: true,
  storeId: true,
  productId: true,
  quantity: true,
  minQuantity: true,
  store: { select: { id: true, name: true } },
  product: { select: { id: true, sku: true, name: true, unit: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.StockSelect;
