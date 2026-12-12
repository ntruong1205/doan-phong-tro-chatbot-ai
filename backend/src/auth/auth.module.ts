import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import { UsersRepository } from '../users/users.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { JWT_TTL_SECONDS, jwtModuleOptions, readJwtTtlSeconds } from './jwt.config';

@Module({
  imports: [JwtModule.registerAsync({ useFactory: jwtModuleOptions })],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    PrismaService,
    UsersRepository,
    AuthGuard,
    RolesGuard,
    { provide: JWT_TTL_SECONDS, useFactory: readJwtTtlSeconds },
    { provide: APP_GUARD, useExisting: AuthGuard },
    { provide: APP_GUARD, useExisting: RolesGuard },
  ],
  exports: [AuthGuard, RolesGuard],
})
export class AuthModule {}
