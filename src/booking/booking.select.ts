import { Prisma } from '@prisma/client';

export const selectBooking = {
  id: true,
  storeId: true,
  customerId: true,
  bookingResourceId: true,
  createdById: true,
  startAt: true,
  endAt: true,
  nextBillingDate: true,
  depositAmount: true,
  depositStatus: true,
  status: true,
  notes: true,
  store: { select: { id: true, name: true } },
  customer: { select: { id: true, name: true, phone: true } },
  bookingResource: {
    select: {
      id: true,
      name: true,
      type: true,
      product: { select: { id: true, name: true } },
      provider: { select: { id: true, displayName: true } },
    },
  },
  createdBy: { select: { id: true, name: true } },
  listSaleItem: {
    select: {
      id: true,
      subtotal: true,
      sale: { select: { id: true, invoiceNo: true, status: true } },
    },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BookingSelect;
