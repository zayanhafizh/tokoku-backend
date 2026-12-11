import { ForbiddenError } from '@casl/ability';
import {
  ArgumentsHost,
  Catch,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import {
  NotFoundError,
  PrismaClientKnownRequestError,
} from '@prisma/client/runtime/library';
import * as format from 'string-format';
import prismaErrorMessages from '../i18n/en/prisma-error.i18n';
import { PrismaExceptionResponse } from '../interfaces/exception-response.interface';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // menangkap ForbiddenError dari casl
    // https://casl.js.org/v6/en/package/casl-prisma#finding-accessible-records
    if (exception instanceof ForbiddenError)
      exception = new ForbiddenException(
        'Tidak diizinkan untuk mengakses data ini.',
      );

    // menangkap NotFoundError dari Prisma findUniqueOrThrow dan findFirstOrThrow
    // https://www.prisma.io/docs/reference/api-reference/prisma-client-reference#findfirstorthrow
    if (exception instanceof NotFoundError)
      exception = new NotFoundException(exception.message);

    // menangkap PrismaClientKnownRequestError
    // https://www.prisma.io/docs/reference/api-reference/error-reference#prisma-client-query-engine
    if (exception instanceof PrismaClientKnownRequestError) {
      const messageTemplate = prismaErrorMessages[exception.code];

      const errorWithConstraint = ['P2002', 'P2011'];

      const messageArgs = errorWithConstraint.includes(exception.code)
        ? {
            ...exception.meta,
            constraint: JSON.stringify(exception.meta),
          }
        : exception.meta;

      const message = messageTemplate
        ? format(messageTemplate, messageArgs)
        : `Terjadi error dengan kode ${exception.code} pada Prisma, silakan hubungi administrator.`;

      const exceptionResponse: PrismaExceptionResponse = {
        statusCode: exception.code,
        message,
        meta: exception.meta,
        error: 'Internal Server Error',
      };

      exception = new InternalServerErrorException(exceptionResponse);
    }

    super.catch(exception, host);
  }
}
