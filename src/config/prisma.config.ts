import { Prisma } from '@prisma/client';
import { registerAs } from '@nestjs/config';

export type PrismaConfig = {
  transaction: {
    maxWait?: number;
    timeout?: number;
    isolationLevel?: Prisma.TransactionIsolationLevel;
  };
};

export default registerAs<PrismaConfig>('prisma', () => ({
  transaction: {
    maxWait: parseInt(process.env.TRANSACTION_MAX_WAIT) || 5000,
    timeout: parseInt(process.env.TRANSACTION_TIMEOUT) || 10000,
  },
}));
