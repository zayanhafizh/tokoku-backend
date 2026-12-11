import { Module } from '@nestjs/common';
import { ClsModule, ClsService } from 'nestjs-cls';
import { ClsStoreService } from './cls.service';

@Module({
  imports: [
    ClsModule.forRoot({
      middleware: { mount: true },
    }),
  ],
  providers: [
    {
      provide: ClsStoreService,
      useExisting: ClsService,
    },
  ],
  exports: [ClsStoreService],
})
export class ClsStoreModule {}
