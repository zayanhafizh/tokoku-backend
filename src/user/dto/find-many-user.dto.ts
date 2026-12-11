import { IsOptional, IsString, MaxLength } from 'class-validator';
import { UserWhereInputDto } from '../../common/dtos/prisma-where-inputs/user-where-input.dto';

export class FindManyUserDto extends UserWhereInputDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  public search?: string;
}
