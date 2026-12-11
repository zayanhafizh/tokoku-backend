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
import { CreateStoreMemberDto } from './dto/create-store-member.dto';
import { FindManyStoreMemberDto } from './dto/find-many-store-member.dto';
import { PaginateStoreMemberDto } from './dto/paginate-store-member.dto';
import { UpdateStoreMemberDto } from './dto/update-store-member.dto';
import { StoreMemberService } from './store-member.service';

@Controller({
  version: ['1'],
  path: 'store-member',
})
export class StoreMemberController {
  constructor(private readonly storeMemberService: StoreMemberService) {}

  @Get()
  @Rule('read', 'StoreMember')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyStoreMemberDto,
    @Query() paginationDto: PaginateStoreMemberDto,
  ) {
    return this.storeMemberService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'StoreMember')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.storeMemberService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'StoreMember')
  create(@User() user: UserPayload, @Body() createDto: CreateStoreMemberDto) {
    return this.storeMemberService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'StoreMember')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateStoreMemberDto,
  ) {
    return this.storeMemberService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'StoreMember')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.storeMemberService.remove(user, id);
  }
}
