import { registerAs } from '@nestjs/config';

export type AuthConfig = {
  jwtSecret: string;
  jwtExpiresIn: string;
  cacheTtlMs: number;
};

export default registerAs<AuthConfig>('auth', () => ({
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cacheTtlMs: parseInt(process.env.AUTH_CACHE_TTL_MS) || 300000,
}));
