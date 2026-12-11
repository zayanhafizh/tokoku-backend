import { registerAs } from '@nestjs/config';
import { RedisConfig } from './redis.type';

export type CacheConfig = {
  redis: RedisConfig;
};

export default registerAs<CacheConfig>('cache', () => ({
  redis: {
    host: process.env.CACHE_REDIS_HOST || 'localhost',
    port: parseInt(process.env.CACHE_REDIS_PORT) || 6379,
    password: process.env.CACHE_REDIS_PASSWORD ?? undefined,
    user: process.env.CACHE_REDIS_USER ?? undefined,
  },
}));
