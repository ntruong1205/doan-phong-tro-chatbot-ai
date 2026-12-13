import { randomUUID } from 'node:crypto';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiError } from '../http/api-error';
import { UsersRepository } from '../users/users.repository';
import { PasswordService } from './password.service';
import type { RegisterDto } from './register.dto';
import type { AuthenticatedUser } from './role';
import type { LoginDto } from './login.dto';
import { JWT_TTL_SECONDS } from './jwt.config';

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthenticatedUser;
}

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyHash!: string;

  constructor(
    private readonly users: UsersRepository,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
    @Inject(JWT_TTL_SECONDS) private readonly expiresIn: number,
  ) {}

  async onModuleInit() {
    this.dummyHash = await this.passwords.hash(randomUUID());
  }

  async register(input: RegisterDto): Promise<AuthenticatedUser> {
    const passwordHash = await this.passwords.hash(input.password);
    return this.users.create({ email: input.email, passwordHash, role: input.role });
  }

  updateProfile(id: string, name: string) {
    return this.users.updateProfile(id, name);
  }

  async changePassword(id: string, current: string, next: string) {
    const account = await this.users.credential(id);
    if (!account || !await this.passwords.verify(account.passwordHash, current)) {
      throw new ApiError(403, 'INVALID_CREDENTIALS', 'Mật khẩu hiện tại không đúng.');
    }
    if (current === next) throw new ApiError(400, 'PASSWORD_UNCHANGED', 'Hãy chọn mật khẩu mới.');
    const result = await this.users.replacePassword(id, account.passwordHash, await this.passwords.hash(next));
    if (!result.count) throw new ApiError(409, 'ACCOUNT_STATE_CONFLICT', 'Tài khoản đã thay đổi.');
    return { id, changed: true };
  }

  async login(input: LoginDto): Promise<LoginResult> {
    const account = await this.users.findByEmail(input.email);
    const valid = await this.passwords.verify(account?.passwordHash ?? this.dummyHash, input.password);
    if (!account || !valid || account.lockedAt) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
    }

    return {
      accessToken: await this.jwt.signAsync({ sub: account.id, sessionVersion: account.sessionVersion }),
      tokenType: 'Bearer',
      expiresIn: this.expiresIn,
      user: { id: account.id, role: account.role },
    };
  }
}
