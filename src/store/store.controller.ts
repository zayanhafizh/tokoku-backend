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
import { CreateStoreDto } from './dto/create-store.dto';
import { FindManyStoreDto } from './dto/find-many-store.dto';
import { PaginateStoreDto } from './dto/paginate-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { StoreService } from './store.service';

@Controller({
  version: ['1'],
  path: 'store',
})
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @Rule('read', 'Store')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyStoreDto,
    @Query() paginationDto: PaginateStoreDto,
  ) {
    return this.storeService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Store')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.storeService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Store')
  create(@User() user: UserPayload, @Body() createDto: CreateStoreDto) {
    return this.storeService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Store')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateStoreDto,
  ) {
    return this.storeService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Store')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.storeService.remove(user, id);
  }
}
