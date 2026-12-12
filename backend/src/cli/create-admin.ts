import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { config } from 'dotenv';
import { PasswordService } from '../auth/password.service';
import { AccountCredentialsDto } from '../auth/register.dto';
import { AuthenticatedUser, Role } from '../auth/role';
import { PrismaService } from '../database/prisma.service';
import { ApiError } from '../http/api-error';
import { UsersRepository } from '../users/users.repository';

function invalidInput() {
  return new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu tài khoản quản trị không hợp lệ.');
}

export async function createAdmin(input: unknown): Promise<AuthenticatedUser> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalidInput();
  }
  const credentials = plainToInstance(AccountCredentialsDto, input);
  const errors = await validate(credentials, { whitelist: true, forbidNonWhitelisted: true });
  if (errors.length > 0) {
    throw invalidInput();
  }

  const database = new PrismaService();
  try {
    const passwordHash = await new PasswordService().hash(credentials.password);
    return await new UsersRepository(database).create({
      email: credentials.email,
      passwordHash,
      role: Role.Admin,
    });
  } finally {
    await database.$disconnect();
  }
}

async function readCredentials(): Promise<unknown> {
  if (process.stdin.isTTY) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Hãy truyền JSON qua stdin theo hướng dẫn README.');
  }
  process.stdin.setEncoding('utf8');
  let input = '';
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 4096) {
      throw invalidInput();
    }
  }
  try {
    return JSON.parse(input);
  } catch {
    throw invalidInput();
  }
}

async function run() {
  try {
    config({ quiet: true });
    await createAdmin(await readCredentials());
    process.stdout.write('Đã tạo tài khoản quản trị.\n');
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Không thể tạo tài khoản quản trị.';
    process.stderr.write(message + '\n');
    process.exitCode = 1;
  }
}

if (require.main === module) {
  void run();
}
