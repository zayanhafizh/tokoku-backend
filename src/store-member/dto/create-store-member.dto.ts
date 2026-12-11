import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class CreateStoreMemberDto {
  @IsUUID()
  public storeId: string;

  @IsUUID()
  public roleId: string;

  @ValidateIf((dto: CreateStoreMemberDto) => !dto.email)
  @IsUUID()
  public userId?: string;

  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toString().trim().toLowerCase())
  public email?: string;
}
