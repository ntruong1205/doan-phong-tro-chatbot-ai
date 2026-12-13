import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';
import { ApiError } from '../http/api-error';

export class ReasonDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 2000)
  reason!: string;
}

export function parseResourceId(value: string): bigint {
  if (!/^[1-9][0-9]{0,18}$/.test(value) || BigInt(value) > 9223372036854775807n) {
    throw new ApiError(400, 'INVALID_ID', 'Mã tài nguyên không hợp lệ.');
  }
  return BigInt(value);
}
