import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository';
import { PasswordService } from './password.service';
import type { RegisterDto } from './register.dto';
import type { AuthenticatedUser } from './role';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwords: PasswordService,
  ) {}

  async register(input: RegisterDto): Promise<AuthenticatedUser> {
    const passwordHash = await this.passwords.hash(input.password);
    return this.users.create({ email: input.email, passwordHash, role: input.role });
  }
}
