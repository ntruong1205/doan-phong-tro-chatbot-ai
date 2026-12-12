import type { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ApiError } from './api-error';
import { ApiErrorFilter } from './api-error.filter';

export function configureHttp(app: INestApplication) {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    validationError: { target: false, value: false },
    exceptionFactory: (errors) => new ApiError(
      400,
      'VALIDATION_ERROR',
      'Dữ liệu gửi lên không hợp lệ.',
      errors.flatMap(({ property, constraints }) =>
        Object.keys(constraints ?? {}).map((issue) => ({ field: property, issue })),
      ),
    ),
  }));
  app.useGlobalFilters(new ApiErrorFilter(app.get(HttpAdapterHost)));
}
