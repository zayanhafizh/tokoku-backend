import { Controller, Get, Query } from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { FindManyStockMovementDto } from './dto/find-many-stock-movement.dto';
import { PaginateStockMovementDto } from './dto/paginate-stock-movement.dto';
import { StockMovementService } from './stock-movement.service';

@Controller({
  version: ['1'],
  path: 'stock-movement',
})
export class StockMovementController {
  constructor(private readonly stockMovementService: StockMovementService) {}

  @Get()
  @Rule('read', 'StockMovement')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyStockMovementDto,
    @Query() paginationDto: PaginateStockMovementDto,
  ) {
    return this.stockMovementService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'StockMovement')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.stockMovementService.findOne(user, id);
  }
}
