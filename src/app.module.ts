import {
  CacheModule,
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { redisStore } from 'cache-manager-ioredis-yet';
import { AuthModule } from './auth/auth.module';
import { BookingResourceModule } from './booking-resource/booking-resource.module';
import { BookingModule } from './booking/booking.module';
import { BusinessModule } from './business/business.module';
import { CaslModule } from './casl/casl.module';
import { CategoryModule } from './category/category.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AuthGuard } from './common/guards/auth.guard';
import { RuleGuard } from './common/guards/rule.guard';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AuthMiddleware } from './common/middlewares/auth.middleware';
import appConfig from './config/app.config';
import authConfig from './config/auth.config';
import cacheConfig from './config/cache.config';
import httpConfig from './config/http.config';
import prismaConfig from './config/prisma.config';
import { CustomerModule } from './customer/customer.module';
import { PaginationModule } from './pagination/pagination.module';
import { PaymentModule } from './payment/payment.module';
import { PermissionModule } from './permission/permission.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProductModule } from './product/product.module';
import { ProviderScheduleModule } from './provider-schedule/provider-schedule.module';
import { RoleModule } from './role/role.module';
import { SaleModule } from './sale/sale.module';
import { ServiceProviderModule } from './service-provider/service-provider.module';
import { StockMovementModule } from './stock-movement/stock-movement.module';
import { StockModule } from './stock/stock.module';
import { StoreMemberModule } from './store-member/store-member.module';
import { StoreModule } from './store/store.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [appConfig, httpConfig, prismaConfig, cacheConfig, authConfig],
      isGlobal: true,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async (configService: ConfigService) => {
        return {
          store: await redisStore({
            host: configService.get<string>('cache.redis.host'),
            port: configService.get<number>('cache.redis.port'),
            username: configService.get<string | undefined>('cache.redis.user'),
            password: configService.get<string | undefined>(
              'cache.redis.password',
            ),
          }),
        };
      },
      inject: [ConfigService],
    }),
    PrismaModule,
    CaslModule,
    PaginationModule,
    AuthModule,
    UserModule,
    BusinessModule,
    StoreModule,
    RoleModule,
    PermissionModule,
    StoreMemberModule,
    CategoryModule,
    ProductModule,
    CustomerModule,
    StockModule,
    StockMovementModule,
    SaleModule,
    PaymentModule,
    ServiceProviderModule,
    ProviderScheduleModule,
    BookingResourceModule,
    BookingModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RuleGuard,
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
        always: true,
      }),
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
