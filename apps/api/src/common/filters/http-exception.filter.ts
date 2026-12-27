import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@expotrims/shared-types';
import type { Request, Response } from 'express';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected error occurred.';
    let details: unknown;

    if (isHttpException) {
      const exceptionResponse = exception.getResponse();
      code = exception.name.replace(/Exception$/, '').toUpperCase() || 'HTTP_ERROR';

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const body = exceptionResponse as Record<string, unknown>;
        if (Array.isArray(body['message'])) {
          message = 'Validation failed.';
          details = body['message'];
          code = 'VALIDATION_ERROR';
        } else if (typeof body['message'] === 'string') {
          message = body['message'];
        } else {
          message = exception.message;
        }
        if (typeof body['error'] === 'string' && code === 'HTTP_ERROR') {
          code = body['error'].toUpperCase().replace(/\s+/g, '_');
        }
      }
    } else {
      const err = exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(
        `Unhandled exception on ${request.method} ${request.url}: ${err.message}`,
        err.stack,
      );
      if (process.env['NODE_ENV'] !== 'production') {
        details = err.message;
      }
    }

    const payload: ApiErrorResponse = {
      success: false,
      error: {
        statusCode,
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
      path: request.originalUrl || request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(payload);
  }
}
