import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, SaleStatus } from '@prisma/client';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { FindManyPaymentDto } from './dto/find-many-payment.dto';
import { PaginatePaymentDto } from './dto/paginate-payment.dto';
import { selectPayment } from './payment.select';
import { buildPaymentData, resolveSaleStatus } from './payment.util';

@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyPaymentDto,
    paginationDto: PaginatePaymentDto,
  ) {
    const where: Prisma.PaymentWhereInput = {
      AND: [accessibleBy(ability).Payment, findManyDto],
    };

    return this.pagination.paginate(
      'Payment',
      selectPayment,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.payment.findFirstOrThrow({
      select: selectPayment,
      where: { id, AND: [accessibleBy(ability).Payment] },
    });
  }

  async create(
    { ability }: UserPayload,
    { saleId, paidAt, ...paymentDto }: CreatePaymentDto,
  ) {
    return this.prisma.$persistentTransaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        select: {
          storeId: true,
          total: true,
          status: true,
          listPayment: { select: { amount: true } },
        },
        where: { id: saleId },
      });

      if (!sale) throw new NotFoundException('Transaksi tidak ditemukan');

      this.scopeGuard.assertCanInStore(
        ability,
        'create',
        'Payment',
        sale.storeId,
      );

      if (sale.status !== SaleStatus.PENDING)
        throw new BadRequestException(
          sale.status === SaleStatus.VOID
            ? 'Transaksi sudah dibatalkan'
            : 'Transaksi sudah lunas',
        );

      const paid = sale.listPayment.reduce(
        (sum, payment) => sum + payment.amount,
        BigInt(0),
      );

      const data = buildPaymentData(paymentDto, sale.total - paid);

      const payment = await tx.payment.create({
        select: selectPayment,
        data: { ...data, saleId, paidAt },
      });

      await tx.sale.update({
        data: { status: resolveSaleStatus(sale.total, paid + data.amount) },
        where: { id: saleId },
      });

      return payment;
    });
  }
}
