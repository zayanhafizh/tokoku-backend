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
import { BusinessService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { FindManyBusinessDto } from './dto/find-many-business.dto';
import { PaginateBusinessDto } from './dto/paginate-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';

@Controller({
  version: ['1'],
  path: 'business',
})
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Get()
  @Rule('read', 'Business')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyBusinessDto,
    @Query() paginationDto: PaginateBusinessDto,
  ) {
    return this.businessService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Business')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.businessService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Business')
  create(@User() user: UserPayload, @Body() createDto: CreateBusinessDto) {
    return this.businessService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Business')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateBusinessDto,
  ) {
    return this.businessService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Business')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.businessService.remove(user, id);
  }
}
