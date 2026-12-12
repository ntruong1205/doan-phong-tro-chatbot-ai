import { HttpException } from '@nestjs/common';

export interface ValidationDetail {
  field: string;
  issue: string;
}

export class ApiError extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    message: string,
    readonly details?: ValidationDetail[],
  ) {
    super(message, status);
  }
}
