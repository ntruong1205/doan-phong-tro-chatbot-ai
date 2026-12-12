import { Module } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UsersRepository } from '../users/users.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, PasswordService, PrismaService, UsersRepository],
})
export class AuthModule {}
