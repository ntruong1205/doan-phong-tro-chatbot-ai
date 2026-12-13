import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { isUUID } from 'class-validator';
import { ApiError } from '../http/api-error';
import { UsersRepository } from '../users/users.repository';
import type { AuthenticatedRequest } from './current-user.decorator';
import { PublicMetadata } from './public.decorator';
import { RoleMetadata } from './roles.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride(PublicMetadata, targets);
    const roles = this.reflector.getAllAndOverride(RoleMetadata, targets);
    if (isPublic && !roles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = /^Bearer +([^\s,]+)$/i.exec(request.headers.authorization ?? '')?.[1];
    if (!token) {
      throw this.unauthenticated();
    }

    let claims: { sub?: unknown; exp?: unknown; sessionVersion?: unknown };
    try {
      claims = await this.jwt.verifyAsync(token);
    } catch {
      throw this.unauthenticated();
    }
    if (typeof claims.sub !== 'string' || !isUUID(claims.sub) || typeof claims.exp !== 'number') {
      throw this.unauthenticated();
    }

    const identity = await this.users.findIdentityById(claims.sub);
    if (!identity || identity.lockedAt || identity.sessionVersion !== (claims.sessionVersion ?? 0)) {
      throw this.unauthenticated();
    }
    request.user = { id: identity.id, role: identity.role, ...(identity.displayName ? { displayName: identity.displayName } : {}) };
    return true;
  }

  private unauthenticated(): ApiError {
    return new ApiError(401, 'UNAUTHENTICATED', 'Cần thông tin xác thực hợp lệ.');
  }
}
