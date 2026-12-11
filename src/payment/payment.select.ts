import { Prisma } from '@prisma/client';

export const selectPayment = {
  id: true,
  saleId: true,
  method: true,
  amount: true,
  amountReceived: true,
  changeAmount: true,
  reference: true,
  paidAt: true,
  sale: {
    select: {
      id: true,
      invoiceNo: true,
      storeId: true,
      total: true,
      status: true,
    },
  },
  createdAt: true,
} satisfies Prisma.PaymentSelect;
