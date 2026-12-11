import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { ClsStoreService } from '../cls/cls.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor(
    private readonly clsService: ClsStoreService,
    private readonly config: ConfigService,
  ) {
    super();
  }
  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication) {
    this.$on('beforeExit', async () => {
      await app.close();
    });
  }

  async $persistentTransaction<R>(
    fnTransaction: (tx: Prisma.TransactionClient) => Promise<R>,
    options?: {
      maxWait?: number;
      timeout?: number;
      isolationLevel?: Prisma.TransactionIsolationLevel;
    },
  ): Promise<R> {
    const tx = this.clsService.get('prismaTransaction');

    if (tx) {
      return fnTransaction(tx);
    }

    if (!options) {
      options = {
        maxWait: this.config.get<number>('prisma.transaction.maxWait'),
        timeout: this.config.get<number>('prisma.transaction.timeout'),
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      };
    }

    return await this.$transaction(async (tx) => {
      this.clsService.set('prismaTransaction', tx);
      return fnTransaction(tx);
    }, options);
  }
}
