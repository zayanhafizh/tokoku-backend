import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { CreateSaleDto } from './dto/create-sale.dto';
import { FindManySaleDto } from './dto/find-many-sale.dto';
import { PaginateSaleDto } from './dto/paginate-sale.dto';
import { SaleService } from './sale.service';

@Controller({
  version: ['1'],
  path: 'sale',
})
export class SaleController {
  constructor(private readonly saleService: SaleService) {}

  @Get()
  @Rule('read', 'Sale')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManySaleDto,
    @Query() paginationDto: PaginateSaleDto,
  ) {
    return this.saleService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Sale')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.saleService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Sale')
  create(@User() user: UserPayload, @Body() createDto: CreateSaleDto) {
    return this.saleService.create(user, createDto);
  }

  @Post(':id/void')
  @Rule('update', 'Sale')
  void(@User() user: UserPayload, @Id() id: string) {
    return this.saleService.void(user, id);
  }
}
