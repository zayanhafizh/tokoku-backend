import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateStockDto {
  @IsUUID()
  public storeId: string;

  @IsUUID()
  public productId: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  public quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  public minQuantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  public note?: string;
}
