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
import { CreateCustomerDto } from './dto/create-customer.dto';
import { FindManyCustomerDto } from './dto/find-many-customer.dto';
import { PaginateCustomerDto } from './dto/paginate-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerService } from './customer.service';

@Controller({
  version: ['1'],
  path: 'customer',
})
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()
  @Rule('read', 'Customer')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyCustomerDto,
    @Query() paginationDto: PaginateCustomerDto,
  ) {
    return this.customerService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Customer')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.customerService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Customer')
  create(@User() user: UserPayload, @Body() createDto: CreateCustomerDto) {
    return this.customerService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Customer')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateCustomerDto,
  ) {
    return this.customerService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Customer')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.customerService.remove(user, id);
  }
}
