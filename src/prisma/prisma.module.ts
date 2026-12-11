import { ConfigModule } from '@nestjs/config';
import { ClsStoreModule } from '../cls/cls.module';
import { PrismaService } from './prisma.service';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
  imports: [ClsStoreModule, ConfigModule],
})
export class PrismaModule {}
