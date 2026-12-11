import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateStoreDto {
  @IsUUID()
  public businessId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  public address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  public phone?: string;

  @IsOptional()
  @IsBoolean()
  public isActive?: boolean;
}
