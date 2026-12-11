import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { FindManyPaymentDto } from './dto/find-many-payment.dto';
import { PaginatePaymentDto } from './dto/paginate-payment.dto';
import { PaymentService } from './payment.service';

@Controller({
  version: ['1'],
  path: 'payment',
})
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get()
  @Rule('read', 'Payment')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyPaymentDto,
    @Query() paginationDto: PaginatePaymentDto,
  ) {
    return this.paymentService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Payment')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.paymentService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Payment')
  create(@User() user: UserPayload, @Body() createDto: CreatePaymentDto) {
    return this.paymentService.create(user, createDto);
  }
}
