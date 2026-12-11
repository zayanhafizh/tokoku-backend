import { Prisma } from '@prisma/client';

export const selectSale = {
  id: true,
  storeId: true,
  cashierId: true,
  customerId: true,
  invoiceNo: true,
  subtotal: true,
  discount: true,
  tax: true,
  total: true,
  status: true,
  store: { select: { id: true, name: true } },
  cashier: { select: { id: true, name: true } },
  customer: { select: { id: true, name: true, phone: true } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.SaleSelect;

export const selectSaleDetail = {
  ...selectSale,
  listSaleItem: {
    select: {
      id: true,
      productId: true,
      bookingId: true,
      qty: true,
      unitPrice: true,
      discount: true,
      subtotal: true,
      product: { select: { id: true, sku: true, name: true, unit: true } },
    },
    orderBy: { createdAt: 'asc' },
  },
  listPayment: {
    select: {
      id: true,
      method: true,
      amount: true,
      amountReceived: true,
      changeAmount: true,
      reference: true,
      paidAt: true,
    },
    orderBy: { paidAt: 'asc' },
  },
} satisfies Prisma.SaleSelect;
