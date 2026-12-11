import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class CreateServiceProviderDto {
  @IsUUID()
  public storeId: string;

  @ValidateIf((dto: CreateServiceProviderDto) => !dto.email)
  @IsUUID()
  public userId?: string;

  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public displayName: string;

  @IsOptional()
  @IsBoolean()
  public isActive?: boolean;
}
