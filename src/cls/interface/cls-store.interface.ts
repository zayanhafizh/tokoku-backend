import { PrismaClient } from '@prisma/client';
import { ClsStore } from 'nestjs-cls';

export interface ClsStoreInterface extends ClsStore {
  prismaTransaction: Omit<
    PrismaClient,
    '$on' | '$connect' | '$disconnect' | '$use' | '$transaction'
  >;
}
