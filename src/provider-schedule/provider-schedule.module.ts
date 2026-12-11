import { Module } from '@nestjs/common';
import { ProviderScheduleController } from './provider-schedule.controller';
import { ProviderScheduleService } from './provider-schedule.service';

@Module({
  controllers: [ProviderScheduleController],
  providers: [ProviderScheduleService],
})
export class ProviderScheduleModule {}
