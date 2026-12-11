import { PermissionAction } from '@prisma/client';
import { IsEnum, IsIn } from 'class-validator';
import {
  GrantableSubjectName,
  grantableSubjectNames,
} from '../../casl/types/subject.type';

export class PermissionItemDto {
  @IsIn(grantableSubjectNames)
  public resource: GrantableSubjectName;

  @IsEnum(PermissionAction)
  public action: PermissionAction;
}
