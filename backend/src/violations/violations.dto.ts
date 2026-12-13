import { Transform, Type } from 'class-transformer';
import { Equals, IsBoolean, IsIn, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
import { ApiError } from '../http/api-error';

export class ReasonDto {
  @Transform(({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 2000)
  reason!: string;
}

export class CreateReportDto extends ReasonDto {
  @IsIn(['listing', 'review'])
  targetType!: 'listing' | 'review';

  @IsString()
  targetId!: string;

  @IsOptional()
  @IsString()
  @Length(1, 2000)
  description?: string;
}

export class ChangeReportStatusDto extends ReasonDto {
  @IsIn(['in_progress', 'resolved'])
  status!: 'in_progress' | 'resolved';
}

export class LockDto extends ReasonDto {
  @IsBoolean()
  locked!: boolean;
}

export class HideDto extends ReasonDto {
  @Equals(true)
  hidden!: true;
}

export class ProcessingDto extends ReasonDto {
  @IsIn(['processing', 'resolved'])
  status!: 'processing' | 'resolved';
}

export class PageDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 25;
}

export class ReportQueryDto extends PageDto {
  @IsOptional()
  @IsIn(['new', 'in_progress', 'resolved'])
  status?: 'new' | 'in_progress' | 'resolved';
}

export function parseResourceId(value: string): bigint {
  if (!/^[1-9][0-9]{0,18}$/.test(value) || BigInt(value) > 9223372036854775807n) {
    throw new ApiError(400, 'INVALID_ID', 'Mã tài nguyên không hợp lệ.');
  }
  return BigInt(value);
}
