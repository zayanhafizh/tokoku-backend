export type RedisConfig =
  | {
      host: string;
      port: number;
      password?: string;
      user?: string;
    }
  | {
      url: string;
    };
