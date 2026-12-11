import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsUUID()
  public businessId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  public name: string;
}
