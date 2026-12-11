import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductType, StockMovementType } from '@prisma/client';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { CreateStockDto } from './dto/create-stock.dto';
import { FindLowStockDto } from './dto/find-low-stock.dto';
import { FindManyStockDto } from './dto/find-many-stock.dto';
import { PaginateStockDto } from './dto/paginate-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { StockLedgerService } from './stock-ledger.service';
import { selectStock } from './stock.select';

@Injectable()
export class StockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly stockLedger: StockLedgerService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyStockDto,
    paginationDto: PaginateStockDto,
  ) {
    const where: Prisma.StockWhereInput = {
      AND: [accessibleBy(ability).Stock, findManyDto],
    };

    return this.pagination.paginate('Stock', selectStock, where, paginationDto);
  }

  // Prisma 4 belum mendukung perbandingan antar kolom (quantity <= min_quantity),
  // jadi penyaringan dilakukan setelah data diambil.
  async findLowStock({ ability }: UserPayload, { storeId }: FindLowStockDto) {
    const stocks = await this.prisma.stock.findMany({
      select: selectStock,
      where: {
        ...(storeId && { storeId }),
        product: { deletedAt: null },
        AND: [accessibleBy(ability).Stock],
      },
      orderBy: [{ quantity: 'asc' }],
    });

    return stocks.filter((stock) => stock.quantity <= stock.minQuantity);
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.stock.findFirstOrThrow({
      select: selectStock,
      where: { id, AND: [accessibleBy(ability).Stock] },
    });
  }

  async create(
    { id: userId, ability }: UserPayload,
    { storeId, productId, quantity = 0, minQuantity = 0, note }: CreateStockDto,
  ) {
    this.scopeGuard.assertCanInStore(ability, 'create', 'Stock', storeId);

    return this.prisma.$persistentTransaction(async (tx) => {
      await this.stockLedger.ensureStockEnabled(tx, storeId);

      const store = await tx.store.findUniqueOrThrow({
        select: { businessId: true },
        where: { id: storeId },
      });

      const product = await tx.product.findFirst({
        select: { type: true, trackStock: true },
        where: { id: productId, businessId: store.businessId, deletedAt: null },
      });

      if (!product)
        throw new BadRequestException('Produk tidak ditemukan pada usaha ini');

      if (product.type !== ProductType.GOODS || !product.trackStock)
        throw new BadRequestException(
          'Stok hanya dapat dibuat untuk produk GOODS dengan pelacakan stok aktif',
        );

      const stock = await tx.stock.create({
        select: { id: true },
        data: { storeId, productId, minQuantity },
      });

      if (quantity > 0)
        await this.stockLedger.applyMovement(tx, {
          stockId: stock.id,
          type: StockMovementType.IN,
          quantity: BigInt(quantity),
          createdById: userId,
          note: note ?? 'Stok awal',
        });

      return tx.stock.findUniqueOrThrow({
        select: selectStock,
        where: { id: stock.id },
      });
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateStockDto,
  ) {
    const resource = await this.prisma.stock.findFirst({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').Stock] },
    });

    if (!resource) throw new NotFoundException('Stok tidak ditemukan');

    return this.prisma.stock.update({
      select: selectStock,
      data: updateDto,
      where: { id },
    });
  }

  async adjust(
    { id: userId, ability }: UserPayload,
    id: string,
    { type, quantity, note }: AdjustStockDto,
  ) {
    return this.prisma.$persistentTransaction(async (tx) => {
      const resource = await tx.stock.findFirst({
        select: { id: true, storeId: true, quantity: true },
        where: { id, AND: [accessibleBy(ability, 'update').Stock] },
      });

      if (!resource) throw new NotFoundException('Stok tidak ditemukan');

      await this.stockLedger.ensureStockEnabled(tx, resource.storeId);

      const amount = BigInt(quantity);

      const delta = {
        [StockMovementType.IN]: amount,
        [StockMovementType.OUT]: -amount,
        [StockMovementType.ADJUSTMENT]: amount - resource.quantity,
      }[type];

      if (delta === BigInt(0))
        throw new BadRequestException('Tidak ada perubahan jumlah stok');

      await this.stockLedger.applyMovement(tx, {
        stockId: id,
        type,
        quantity: delta,
        createdById: userId,
        note,
      });

      return tx.stock.findUniqueOrThrow({ select: selectStock, where: { id } });
    });
  }
}
