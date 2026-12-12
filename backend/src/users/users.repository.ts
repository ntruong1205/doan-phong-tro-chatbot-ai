import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser, Role } from '../auth/role';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http/api-error';

const identityFields = { id: true, role: true } as const;

@Injectable()
export class UsersRepository {
  constructor(private readonly database: PrismaService) {}

  async create(input: {
    email: string;
    passwordHash: string;
    role: Role;
  }): Promise<AuthenticatedUser> {
    try {
      return await this.database.user.create({ data: input, select: identityFields });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ApiError(409, 'EMAIL_ALREADY_REGISTERED', 'Email đã được đăng ký.');
      }
      throw error;
    }
  }

  findByEmail(email: string): Promise<(AuthenticatedUser & { passwordHash: string }) | null> {
    return this.database.user.findUnique({
      where: { email },
      select: { ...identityFields, passwordHash: true },
    });
  }

  findIdentityById(id: string): Promise<AuthenticatedUser | null> {
    return this.database.user.findUnique({ where: { id }, select: identityFields });
  }
}
