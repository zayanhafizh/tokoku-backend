import { registerAs } from '@nestjs/config';

export type HttpConfig = {
  host: string;
  port: number;
};

export default registerAs<HttpConfig>('http', () => ({
  host: process.env.HTTP_HOST || 'localhost',
  port: parseInt(process.env.HTTP_PORT) || 3000,
}));
