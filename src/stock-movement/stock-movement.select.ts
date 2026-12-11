import { Prisma } from '@prisma/client';

export const selectStockMovement = {
  id: true,
  stockId: true,
  type: true,
  quantity: true,
  referenceId: true,
  createdById: true,
  note: true,
  stock: {
    select: {
      id: true,
      storeId: true,
      product: { select: { id: true, sku: true, name: true } },
    },
  },
  createdBy: { select: { id: true, name: true } },
  createdAt: true,
} satisfies Prisma.StockMovementSelect;
