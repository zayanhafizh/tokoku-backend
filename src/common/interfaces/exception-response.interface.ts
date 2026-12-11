export interface ExceptionResponse {
  statusCode: string;
  message: string;
}

export interface PrismaExceptionResponse extends ExceptionResponse {
  meta: Record<string, unknown>;
  error?: string;
}
