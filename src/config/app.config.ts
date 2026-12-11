import { registerAs } from '@nestjs/config';

export type AppConfig = {
  timezone: string;
};

export default registerAs<AppConfig>('app', () => ({
  timezone: process.env.APP_TIMEZONE || 'Asia/Jakarta',
}));
