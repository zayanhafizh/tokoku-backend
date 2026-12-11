import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { CreateStockDto } from './dto/create-stock.dto';
import { FindLowStockDto } from './dto/find-low-stock.dto';
import { FindManyStockDto } from './dto/find-many-stock.dto';
import { PaginateStockDto } from './dto/paginate-stock.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { StockService } from './stock.service';

@Controller({
  version: ['1'],
  path: 'stock',
})
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @Rule('read', 'Stock')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyStockDto,
    @Query() paginationDto: PaginateStockDto,
  ) {
    return this.stockService.findAll(user, findManyDto, paginationDto);
  }

  @Get('low-stock')
  @Rule('read', 'Stock')
  findLowStock(
    @User() user: UserPayload,
    @Query() findLowStockDto: FindLowStockDto,
  ) {
    return this.stockService.findLowStock(user, findLowStockDto);
  }

  @Get(':id')
  @Rule('read', 'Stock')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.stockService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Stock')
  create(@User() user: UserPayload, @Body() createDto: CreateStockDto) {
    return this.stockService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Stock')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateStockDto,
  ) {
    return this.stockService.update(user, id, updateDto);
  }

  @Post(':id/adjustment')
  @Rule('update', 'Stock')
  adjust(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() adjustDto: AdjustStockDto,
  ) {
    return this.stockService.adjust(user, id, adjustDto);
  }
}
