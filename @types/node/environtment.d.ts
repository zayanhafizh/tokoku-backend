declare global {
  namespace NodeJS {
    interface ProcessEnv {
      HTTP_HOST: string;
      HTTP_PORT: string;
      DATABASE_URL: string;
      TRANSACTION_MAX_WAIT: string;
      TRANSACTION_TIMEOUT: string;
      CACHE_REDIS_HOST: string;
      CACHE_REDIS_PORT: string;
      CACHE_REDIS_PASSWORD: string;
      CACHE_REDIS_USER: string;
      AUTH_CACHE_TTL_MS: string;
      JWT_SECRET: string;
      JWT_EXPIRES_IN: string;
      APP_TIMEZONE: string;
    }
  }
}

export {};
