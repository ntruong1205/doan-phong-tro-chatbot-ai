import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class ProfileDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 80)
  displayName!: string;
}

export class PasswordDto {
  @IsString()
  @Length(1, 128)
  currentPassword!: string;

  @IsString()
  @Length(15, 128)
  newPassword!: string;
}
