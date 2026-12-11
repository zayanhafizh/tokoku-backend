import { Module } from '@nestjs/common';
import { BookingResourceController } from './booking-resource.controller';
import { BookingResourceService } from './booking-resource.service';

@Module({
  controllers: [BookingResourceController],
  providers: [BookingResourceService],
})
export class BookingResourceModule {}
