import { Module } from '@nestjs/common';
import { StockModule } from '../stock/stock.module';
import { SaleController } from './sale.controller';
import { SaleService } from './sale.service';

@Module({
  imports: [StockModule],
  controllers: [SaleController],
  providers: [SaleService],
})
export class SaleModule {}
