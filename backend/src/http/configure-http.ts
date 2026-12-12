import type { ArgumentMetadata, INestApplication, Type } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { LoginDto } from '../auth/login.dto';
import { RegisterDto } from '../auth/register.dto';
import { ApiError } from './api-error';
import { ApiErrorFilter } from './api-error.filter';

const authFields = new Map<Type<unknown>, readonly string[]>([
  [RegisterDto, ['email', 'password', 'role']],
  [LoginDto, ['email', 'password']],
]);

function validateRawAuthBody(value: unknown, metadata: ArgumentMetadata): unknown {
  const fields = metadata.type === 'body' && metadata.metatype
    ? authFields.get(metadata.metatype)
    : undefined;
  if (!fields || value === null || typeof value !== 'object' || Array.isArray(value)) {
    return value;
  }

  // Nest removes reserved properties before applying its whitelist.
  const extra = Object.keys(value).filter((key) => !fields.includes(key));
  if (extra.length > 0) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Dữ liệu gửi lên không hợp lệ.',
      extra.map((field) => ({ field, issue: 'whitelistValidation' })),
    );
  }
  return value;
}

export function configureHttp(app: INestApplication) {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes({ transform: validateRawAuthBody }, new ValidationPipe({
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
