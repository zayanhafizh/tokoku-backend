import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsPositive,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { SalePaymentDto } from '../../payment/dto/sale-payment.dto';

export class CreateSaleItemDto {
  @IsUUID()
  public productId: string;

  @IsOptional()
  @IsUUID()
  public bookingId?: string;

  @IsInt()
  @IsPositive()
  public qty: number;

  // Kosongkan untuk memakai harga produk (atau price_override resource booking).
  @IsOptional()
  @IsInt()
  @Min(0)
  public unitPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  public discount?: number;
}

export class CreateSaleDto {
  @IsUUID()
  public storeId: string;

  @IsOptional()
  @IsUUID()
  public customerId?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSaleItemDto)
  public items: CreateSaleItemDto[];

  @IsOptional()
  @IsInt()
  @Min(0)
  public discount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  public tax?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalePaymentDto)
  public payments?: SalePaymentDto[];
}
