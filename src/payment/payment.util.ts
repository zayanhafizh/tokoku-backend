import { BadRequestException } from '@nestjs/common';
import { PaymentMethod, SaleStatus } from '@prisma/client';
import { SalePaymentDto } from './dto/sale-payment.dto';

export function buildPaymentData(
  { method, amount, amountReceived, reference }: SalePaymentDto,
  outstanding: bigint,
) {
  const paymentAmount = BigInt(amount);

  if (paymentAmount > outstanding)
    throw new BadRequestException(
      `Nominal pembayaran melebihi sisa tagihan (${outstanding})`,
    );

  if (method !== PaymentMethod.CASH)
    return {
      method,
      amount: paymentAmount,
      amountReceived: paymentAmount,
      changeAmount: BigInt(0),
      reference,
    };

  const received = BigInt(amountReceived ?? amount);

  if (received < paymentAmount)
    throw new BadRequestException(
      'Uang yang diterima kurang dari nominal pembayaran',
    );

  return {
    method,
    amount: paymentAmount,
    amountReceived: received,
    changeAmount: received - paymentAmount,
    reference,
  };
}

export function resolveSaleStatus(total: bigint, paid: bigint): SaleStatus {
  return paid >= total ? SaleStatus.PAID : SaleStatus.PENDING;
}
