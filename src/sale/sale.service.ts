import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BookingStatus,
  Prisma,
  SaleStatus,
  StockMovementType,
} from '@prisma/client';
import { DateTime } from 'luxon';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { buildPaymentData, resolveSaleStatus } from '../payment/payment.util';
import { PrismaService } from '../prisma/prisma.service';
import { StockLedgerService } from '../stock/stock-ledger.service';
import { CreateSaleDto, CreateSaleItemDto } from './dto/create-sale.dto';
import { FindManySaleDto } from './dto/find-many-sale.dto';
import { PaginateSaleDto } from './dto/paginate-sale.dto';
import { selectSale, selectSaleDetail } from './sale.select';

type SaleStore = {
  id: string;
  businessId: string;
  enableStock: boolean;
};

@Injectable()
export class SaleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly stockLedger: StockLedgerService,
    private readonly config: ConfigService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManySaleDto,
    paginationDto: PaginateSaleDto,
  ) {
    const where: Prisma.SaleWhereInput = {
      AND: [accessibleBy(ability).Sale, findManyDto],
    };

    return this.pagination.paginate('Sale', selectSale, where, paginationDto);
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.sale.findFirstOrThrow({
      select: selectSaleDetail,
      where: { id, AND: [accessibleBy(ability).Sale] },
    });
  }

  private async getActiveStore(
    tx: Prisma.TransactionClient,
    storeId: string,
  ): Promise<SaleStore> {
    const store = await tx.store.findUnique({
      select: {
        id: true,
        isActive: true,
        businessId: true,
        business: { select: { enableStock: true } },
      },
      where: { id: storeId },
    });

    if (!store) throw new NotFoundException('Cabang tidak ditemukan');

    if (!store.isActive) throw new BadRequestException('Cabang tidak aktif');

    return {
      id: store.id,
      businessId: store.businessId,
      enableStock: store.business.enableStock,
    };
  }

  private async ensureCustomerInBusiness(
    tx: Prisma.TransactionClient,
    businessId: string,
    customerId?: string,
  ) {
    if (!customerId) return;

    const customer = await tx.customer.findFirst({
      select: { id: true },
      where: { id: customerId, businessId },
    });

    if (!customer)
      throw new BadRequestException('Pelanggan tidak ditemukan pada usaha ini');
  }

  private async buildItems(
    tx: Prisma.TransactionClient,
    store: SaleStore,
    items: CreateSaleItemDto[],
  ) {
    const productIds = [...new Set(items.map((item) => item.productId))];
    const bookingIds = [
      ...new Set(items.map((item) => item.bookingId).filter(Boolean)),
    ];

    const [products, bookings] = await Promise.all([
      tx.product.findMany({
        select: {
          id: true,
          name: true,
          price: true,
          type: true,
          trackStock: true,
        },
        where: {
          id: { in: productIds },
          businessId: store.businessId,
          deletedAt: null,
        },
      }),
      tx.booking.findMany({
        select: {
          id: true,
          status: true,
          bookingResource: { select: { priceOverride: true } },
        },
        where: { id: { in: bookingIds }, storeId: store.id },
      }),
    ]);

    const productById = new Map(products.map((p) => [p.id, p]));
    const bookingById = new Map(bookings.map((b) => [b.id, b]));

    const saleItems = items.map((item) => {
      const product = productById.get(item.productId);

      if (!product)
        throw new BadRequestException(
          `Produk ${item.productId} tidak ditemukan pada usaha ini`,
        );

      const booking = item.bookingId
        ? bookingById.get(item.bookingId)
        : undefined;

      if (item.bookingId && !booking)
        throw new BadRequestException(
          `Booking ${item.bookingId} tidak ditemukan pada cabang ini`,
        );

      if (booking?.status === BookingStatus.CANCELLED)
        throw new BadRequestException(
          'Booking yang dibatalkan tidak dapat ditagih',
        );

      const qty = BigInt(item.qty);
      const unitPrice =
        item.unitPrice !== undefined
          ? BigInt(item.unitPrice)
          : booking?.bookingResource.priceOverride ?? product.price;
      const discount = BigInt(item.discount ?? 0);
      const subtotal = qty * unitPrice - discount;

      if (subtotal < BigInt(0))
        throw new BadRequestException(
          `Diskon item ${product.name} melebihi harga`,
        );

      return {
        product,
        data: {
          productId: product.id,
          bookingId: booking?.id,
          qty,
          unitPrice,
          discount,
          subtotal,
        },
      };
    });

    return saleItems;
  }

  private async generateInvoiceNo(
    tx: Prisma.TransactionClient,
    storeId: string,
  ) {
    const now = DateTime.now().setZone(this.config.get<string>('app.timezone'));

    const countToday = await tx.sale.count({
      where: {
        storeId,
        createdAt: {
          gte: now.startOf('day').toJSDate(),
          lte: now.endOf('day').toJSDate(),
        },
      },
    });

    const storeCode = storeId.slice(0, 4).toUpperCase();
    const sequence = (countToday + 1).toString().padStart(4, '0');

    return `INV/${now.toFormat('yyyyMMdd')}/${storeCode}/${sequence}`;
  }

  async create(
    { id: userId, ability }: UserPayload,
    {
      storeId,
      customerId,
      items,
      discount = 0,
      tax = 0,
      payments = [],
    }: CreateSaleDto,
  ) {
    this.scopeGuard.assertCanInStore(ability, 'create', 'Sale', storeId);

    if (payments.length > 0)
      this.scopeGuard.assertCanInStore(ability, 'create', 'Payment', storeId);

    return this.prisma.$persistentTransaction(async (tx) => {
      const store = await this.getActiveStore(tx, storeId);

      await this.ensureCustomerInBusiness(tx, store.businessId, customerId);

      const saleItems = await this.buildItems(tx, store, items);

      const subtotal = saleItems.reduce(
        (sum, item) => sum + item.data.subtotal,
        BigInt(0),
      );
      const total = subtotal - BigInt(discount) + BigInt(tax);

      if (total < BigInt(0))
        throw new BadRequestException('Diskon transaksi melebihi subtotal');

      let outstanding = total;
      const paymentData = payments.map((payment) => {
        const data = buildPaymentData(payment, outstanding);
        outstanding -= data.amount;
        return data;
      });

      const sale = await tx.sale.create({
        select: { id: true, invoiceNo: true },
        data: {
          storeId,
          cashierId: userId,
          customerId,
          invoiceNo: await this.generateInvoiceNo(tx, storeId),
          subtotal,
          discount: BigInt(discount),
          tax: BigInt(tax),
          total,
          status: resolveSaleStatus(total, total - outstanding),
          listSaleItem: { create: saleItems.map((item) => item.data) },
          listPayment: { create: paymentData },
        },
      });

      if (store.enableStock)
        await this.deductStock(tx, store.id, saleItems, sale, userId);

      return tx.sale.findUniqueOrThrow({
        select: selectSaleDetail,
        where: { id: sale.id },
      });
    });
  }

  private async deductStock(
    tx: Prisma.TransactionClient,
    storeId: string,
    saleItems: Awaited<ReturnType<SaleService['buildItems']>>,
    sale: { id: string; invoiceNo: string },
    userId: string,
  ) {
    const qtyByProduct = new Map<string, { name: string; qty: bigint }>();

    for (const { product, data } of saleItems) {
      if (!product.trackStock) continue;

      const current = qtyByProduct.get(product.id);
      qtyByProduct.set(product.id, {
        name: product.name,
        qty: (current?.qty ?? BigInt(0)) + data.qty,
      });
    }

    for (const [productId, { name, qty }] of qtyByProduct) {
      const stock = await tx.stock.findUnique({
        select: { id: true },
        where: { storeId_productId: { storeId, productId } },
      });

      if (!stock)
        throw new BadRequestException(
          `Stok ${name} belum terdaftar di cabang ini`,
        );

      await this.stockLedger.applyMovement(
        tx,
        {
          stockId: stock.id,
          type: StockMovementType.SALE,
          quantity: -qty,
          referenceId: sale.id,
          createdById: userId,
          note: sale.invoiceNo,
        },
        `Stok ${name} tidak mencukupi`,
      );
    }
  }

  async void({ id: userId, ability }: UserPayload, id: string) {
    return this.prisma.$persistentTransaction(async (tx) => {
      const resource = await tx.sale.findFirst({
        select: { id: true, invoiceNo: true, status: true },
        where: { id, AND: [accessibleBy(ability, 'update').Sale] },
      });

      if (!resource) throw new NotFoundException('Transaksi tidak ditemukan');

      if (resource.status === SaleStatus.VOID)
        throw new BadRequestException('Transaksi sudah dibatalkan');

      const saleMovements = await tx.stockMovement.findMany({
        select: { stockId: true, quantity: true },
        where: { referenceId: id, type: StockMovementType.SALE },
      });

      for (const movement of saleMovements) {
        await this.stockLedger.applyMovement(tx, {
          stockId: movement.stockId,
          type: StockMovementType.SALE_VOID,
          quantity: -movement.quantity,
          referenceId: id,
          createdById: userId,
          note: `Void ${resource.invoiceNo}`,
        });
      }

      return tx.sale.update({
        select: selectSaleDetail,
        data: { status: SaleStatus.VOID },
        where: { id },
      });
    });
  }
}
