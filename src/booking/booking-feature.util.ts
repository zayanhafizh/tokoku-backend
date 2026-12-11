import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

export async function getBookingEnabledStore(
  client: Prisma.TransactionClient,
  storeId: string,
) {
  const store = await client.store.findUnique({
    select: {
      id: true,
      businessId: true,
      isActive: true,
      business: { select: { enableBooking: true } },
    },
    where: { id: storeId },
  });

  if (!store) throw new NotFoundException('Cabang tidak ditemukan');

  if (!store.business.enableBooking)
    throw new BadRequestException(
      'Fitur booking belum diaktifkan untuk usaha ini',
    );

  return store;
}
