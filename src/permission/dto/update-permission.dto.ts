import { PartialType } from '@nestjs/mapped-types';
import { PermissionItemDto } from './permission-item.dto';

export class UpdatePermissionDto extends PartialType(PermissionItemDto) {}
