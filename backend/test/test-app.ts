import 'reflect-metadata';
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { configureHttp } from '../src/http/configure-http';
import { testDatabaseUrl } from './test-database';

export async function createTestApp(controllers: Type<unknown>[] = []) {
  const databaseUrl = testDatabaseUrl();

  process.env.DATABASE_URL = databaseUrl;
  process.env.JWT_SECRET = randomUUID() + randomUUID();
  process.env.JWT_ISSUER = 'phongtro-api';
  process.env.JWT_AUDIENCE = 'phongtro-clients';
  process.env.JWT_TTL_SECONDS = '900';
  const prefix = 'kan73-' + randomUUID();
  const pool = new Pool({ connectionString: databaseUrl });
  const moduleRef = await Test.createTestingModule({ imports: [AppModule], controllers }).compile();
  const app: INestApplication = moduleRef.createNestApplication();
  configureHttp(app);
  await app.init();

  return {
    app,
    pool,
    email: (name: string) => prefix + '-' + name + '@example.invalid',
    async close() {
      try {
        await pool.query('DELETE FROM listings WHERE owner_id IN (SELECT ma_nguoidung FROM nguoi_dung WHERE email LIKE $1)', [prefix + '-%']);
        await pool.query('DELETE FROM nguoi_dung WHERE email LIKE $1', [prefix + '-%']);
      } finally {
        try {
          await app.close();
        } finally {
          await pool.end();
        }
      }
    },
  };
}

export const samplePassword = 'mật khẩu mẫu cho kiểm thử';
