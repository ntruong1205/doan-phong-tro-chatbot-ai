import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsString, Length, MaxLength } from 'class-validator';
import { normalizeEmail } from '../users/email';
import { Role } from './role';

export class AccountCredentialsDto {
  @Transform(({ value }) => typeof value === 'string' ? normalizeEmail(value) : value)
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @Length(15, 128)
  password!: string;
}

export class RegisterDto extends AccountCredentialsDto {
  @IsIn([Role.Student, Role.Landlord])
  role!: typeof Role.Student | typeof Role.Landlord;
}
