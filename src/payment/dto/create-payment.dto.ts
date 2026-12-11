import { IsDateString, IsOptional, IsUUID } from 'class-validator';
import { SalePaymentDto } from './sale-payment.dto';

export class CreatePaymentDto extends SalePaymentDto {
  @IsUUID()
  public saleId: string;

  @IsOptional()
  @IsDateString()
  public paidAt?: string;
}
