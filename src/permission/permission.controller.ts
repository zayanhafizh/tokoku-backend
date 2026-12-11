import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { FindManyPermissionDto } from './dto/find-many-permission.dto';
import { PaginatePermissionDto } from './dto/paginate-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { PermissionService } from './permission.service';

@Controller({
  version: ['1'],
  path: 'permission',
})
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @Rule('read', 'Permission')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyPermissionDto,
    @Query() paginationDto: PaginatePermissionDto,
  ) {
    return this.permissionService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Permission')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.permissionService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Permission')
  create(@User() user: UserPayload, @Body() createDto: CreatePermissionDto) {
    return this.permissionService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Permission')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdatePermissionDto,
  ) {
    return this.permissionService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Permission')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.permissionService.remove(user, id);
  }
}
