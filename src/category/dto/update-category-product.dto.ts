import { ArrayUnique, IsArray, IsOptional, IsUUID } from 'class-validator';

export class UpdateCategoryProductDto {
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  public addProductIds: string[] = [];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  public removeProductIds: string[] = [];
}
