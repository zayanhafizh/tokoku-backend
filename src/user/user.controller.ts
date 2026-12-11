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
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { FindManyUserDto } from './dto/find-many-user.dto';
import { PaginateUserDto } from './dto/paginate-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';

@Controller({
  version: ['1'],
  path: 'user',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  findMe(@User() user: UserPayload) {
    return this.userService.findMe(user);
  }

  @Patch('me')
  updateMe(@User() user: UserPayload, @Body() updateDto: UpdateUserDto) {
    return this.userService.updateMe(user, updateDto);
  }

  @Patch('me/password')
  changePassword(
    @User() user: UserPayload,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(user, changePasswordDto);
  }

  @Get()
  @Rule('manage', 'User')
  findAll(
    @Query() findManyDto: FindManyUserDto,
    @Query() paginationDto: PaginateUserDto,
  ) {
    return this.userService.findAll(findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('manage', 'User')
  findOne(@Id() id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  @Rule('manage', 'User')
  create(@Body() createDto: CreateUserDto) {
    return this.userService.create(createDto);
  }

  @Patch(':id')
  @Rule('manage', 'User')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: AdminUpdateUserDto,
  ) {
    return this.userService.update(user, id, updateDto);
  }

  @Patch(':id/password')
  @Rule('manage', 'User')
  resetPassword(@Id() id: string, @Body() resetPasswordDto: ResetPasswordDto) {
    return this.userService.resetPassword(id, resetPasswordDto);
  }

  @Delete(':id')
  @Rule('manage', 'User')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.userService.remove(user, id);
  }
}
