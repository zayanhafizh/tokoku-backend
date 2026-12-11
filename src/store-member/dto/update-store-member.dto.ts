import { IsUUID } from 'class-validator';

export class UpdateStoreMemberDto {
  @IsUUID()
  public roleId: string;
}
