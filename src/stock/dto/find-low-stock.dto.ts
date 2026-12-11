import { IsOptional, IsUUID } from 'class-validator';

export class FindLowStockDto {
  @IsOptional()
  @IsUUID()
  public storeId?: string;
}
