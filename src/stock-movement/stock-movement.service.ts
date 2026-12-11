import { accessibleBy } from '@casl/prisma';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { FindManyStockMovementDto } from './dto/find-many-stock-movement.dto';
import { PaginateStockMovementDto } from './dto/paginate-stock-movement.dto';
import { selectStockMovement } from './stock-movement.select';

@Injectable()
export class StockMovementService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyStockMovementDto,
    paginationDto: PaginateStockMovementDto,
  ) {
    const where: Prisma.StockMovementWhereInput = {
      AND: [accessibleBy(ability).StockMovement, findManyDto],
    };

    return this.pagination.paginate(
      'StockMovement',
      selectStockMovement,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.stockMovement.findFirstOrThrow({
      select: selectStockMovement,
      where: { id, AND: [accessibleBy(ability).StockMovement] },
    });
  }
}
