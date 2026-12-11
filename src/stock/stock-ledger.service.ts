import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, StockMovementType } from '@prisma/client';

export type StockMovementInput = {
  stockId: string;
  type: StockMovementType;
  // bertanda: positif menambah stok, negatif mengurangi stok
  quantity: bigint;
  createdById: string;
  referenceId?: string;
  note?: string;
};

@Injectable()
export class StockLedgerService {
  async ensureStockEnabled(tx: Prisma.TransactionClient, storeId: string) {
    const store = await tx.store.findUnique({
      select: { business: { select: { enableStock: true } } },
      where: { id: storeId },
    });

    if (!store?.business.enableStock)
      throw new BadRequestException(
        'Fitur stok belum diaktifkan untuk usaha ini',
      );
  }

  async applyMovement(
    tx: Prisma.TransactionClient,
    { stockId, quantity, ...movement }: StockMovementInput,
    insufficientMessage = 'Stok tidak mencukupi',
  ) {
    if (quantity < BigInt(0)) {
      // update bersyarat agar stok tidak pernah minus walau ada transaksi paralel
      const { count } = await tx.stock.updateMany({
        data: { quantity: { increment: quantity } },
        where: { id: stockId, quantity: { gte: -quantity } },
      });

      if (count === 0) throw new BadRequestException(insufficientMessage);
    } else if (quantity > BigInt(0)) {
      await tx.stock.update({
        data: { quantity: { increment: quantity } },
        where: { id: stockId },
      });
    }

    return tx.stockMovement.create({
      data: { stockId, quantity, ...movement },
    });
  }
}
