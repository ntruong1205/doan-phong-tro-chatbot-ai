import { randomUUID } from 'node:crypto';
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ApiError } from './api-error';

@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.adapterHost;
    const response = host.switchToHttp().getResponse();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const generic = status >= 500
      ? { code: 'INTERNAL_ERROR', message: 'Lỗi máy chủ.' }
      : { code: 'REQUEST_ERROR', message: 'Yêu cầu không hợp lệ.' };
    const error = exception instanceof ApiError
      ? { code: exception.code, message: exception.message, details: exception.details }
      : generic;

    if (error.code === 'UNAUTHENTICATED') {
      httpAdapter.setHeader(response, 'WWW-Authenticate', 'Bearer');
    }
    httpAdapter.reply(response, { error: { ...error, requestId: randomUUID() } }, status);
  }
}
