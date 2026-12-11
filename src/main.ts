// fix unable to serialize BigInt
// https://github.com/prisma/studio/issues/614
declare global {
  interface BigInt {
    toJSON(): string;
  }
}

BigInt.prototype.toJSON = function (): string {
  return this.toString();
};

import { VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Settings } from 'luxon';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // https://docs.nestjs.com/recipes/prisma#issues-with-enableshutdownhooks
  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  Settings.defaultLocale = 'id';
  Settings.defaultZone = configService.get<string>('app.timezone');

  app.enableCors({
    origin: true,
  });

  app.enableVersioning({
    type: VersioningType.URI,
  });

  await app.listen(
    configService.get<number>('http.port'),
    configService.get<string>('http.host'),
  );
}

bootstrap();
