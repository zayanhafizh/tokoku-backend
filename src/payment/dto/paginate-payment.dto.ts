import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { BasePaginationDto } from '../../common/dtos/base-pagination.dto';
import { PaymentOrderByInputDto } from '../../common/dtos/prisma-order-by-inputs/payment-order-by-input.dto';

export class PaginatePaymentDto extends BasePaginationDto<'Payment'> {
  defaultOrderBy: PaymentOrderByInputDto[] = [{ paidAt: 'desc' }];

  @IsOptional()
  @Type(() => PaymentOrderByInputDto)
  orderBy: PaymentOrderByInputDto[];
}
