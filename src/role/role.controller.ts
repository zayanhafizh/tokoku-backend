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
import { CreateRoleDto } from './dto/create-role.dto';
import { FindManyRoleDto } from './dto/find-many-role.dto';
import { PaginateRoleDto } from './dto/paginate-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleService } from './role.service';

@Controller({
  version: ['1'],
  path: 'role',
})
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  @Rule('read', 'Role')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyRoleDto,
    @Query() paginationDto: PaginateRoleDto,
  ) {
    return this.roleService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Role')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.roleService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Role')
  create(@User() user: UserPayload, @Body() createDto: CreateRoleDto) {
    return this.roleService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Role')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateRoleDto,
  ) {
    return this.roleService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Role')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.roleService.remove(user, id);
  }
}
