import { randomUUID } from 'node:crypto';
import { Controller, Get } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'argon2';
import request from 'supertest';
import { Public } from '../src/auth/public.decorator';
import { Role } from '../src/auth/role';
import { Roles } from '../src/auth/roles.decorator';
import { createTestApp, samplePassword } from './test-app';

@Controller('auth-test')
class AuthorizationTestController {
  @Get('public')
  @Public()
  publicRoute() {
    return { ok: true };
  }

  @Get('admin')
  @Roles(Role.Admin)
  adminRoute() {
    return { ok: true };
  }
}

describe('Login and authorization', () => {
  let fixture: Awaited<ReturnType<typeof createTestApp>>;
  const login = '/api/v1/auth/login';
  const me = '/api/v1/me';
  const admin = '/api/v1/auth-test/admin';
  const jwt = new JwtService();
  const issuer = 'phongtro-api';
  const audience = 'phongtro-clients';

  beforeAll(async () => {
    fixture = await createTestApp([AuthorizationTestController]);
  });
  afterAll(async () => {
    await fixture?.close();
  });

  async function seed(name: string, role: string) {
    const id = randomUUID();
    const email = fixture.email(name);
    await fixture.pool.query(
      'INSERT INTO nguoi_dung (ma_nguoidung, email, matkhau, vaitro) VALUES ($1, $2, $3, $4)',
      [id, email, await hash(samplePassword), role],
    );
    return { id, role, email };
  }

  function sign(id: string, options: Parameters<JwtService['sign']>[1] = {}) {
    return jwt.sign({ sub: id }, {
      secret: process.env.JWT_SECRET, issuer, audience, expiresIn: 900, ...options,
    });
  }

  it.each(['student', 'landlord', 'admin'])('login returns a token for %s', async (role) => {
    const { email, id } = await seed('login-' + role, role);
    const result = await request(fixture.app.getHttpServer()).post(login)
      .send({ email: ' ' + email.toUpperCase() + ' ', password: samplePassword }).expect(200);

    expect(result.body).toEqual({
      accessToken: expect.any(String), expiresIn: 900, tokenType: 'Bearer', user: { id, role },
    });
    expect(result.headers['cache-control']).toBe('no-store');
    await request(fixture.app.getHttpServer()).get(me)
      .set('Authorization', 'Bearer ' + result.body.accessToken).expect(200, { id, role });
  });

  it('login rejects invalid credentials uniformly', async () => {
    const { email } = await seed('wrong-password', 'student');
    const responses = await Promise.all([
      { email, password: 'mật khẩu sai' },
      { email: fixture.email('missing'), password: 'mật khẩu sai' },
    ].map((credentials) =>
      request(fixture.app.getHttpServer()).post(login).send(credentials).expect(401),
    ));

    for (const response of responses) {
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(response.body.error.message).toBe(responses[0].body.error.message);
    }
  });

  it('login rejects invalid payload structure', async () => {
    const result = await request(fixture.app.getHttpServer()).post(login)
      .send({ email: 'invalid', password: 123 }).expect(400);
    expect(result.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('me requires a valid Bearer token', async () => {
    const { id } = await seed('invalid-token', 'landlord');
    const tokens = [
      undefined,
      'not-a-jwt',
      sign(id, { secret: randomUUID() }),
      sign(id, { expiresIn: -1 }),
      sign(id, { issuer: 'wrong-issuer' }),
      sign(id, { audience: 'wrong-audience' }),
      jwt.sign({ sub: id }, { secret: process.env.JWT_SECRET, issuer, audience }),
      sign('not-a-uuid'),
    ];
    for (const token of tokens) {
      const call = request(fixture.app.getHttpServer()).get(me);
      if (token !== undefined) {
        call.set('Authorization', 'Bearer ' + token);
      }
      const result = await call.expect(401).expect('WWW-Authenticate', 'Bearer');
      expect(result.body.error.code).toBe('UNAUTHENTICATED');
    }
  });

  it('deleted account cannot use a previous token', async () => {
    const { id } = await seed('deleted-user', 'student');
    const token = sign(id);
    await request(fixture.app.getHttpServer()).get(me)
      .set('Authorization', 'Bearer ' + token).expect(200);
    await fixture.pool.query('DELETE FROM nguoi_dung WHERE ma_nguoidung = $1', [id]);
    await request(fixture.app.getHttpServer()).get(me)
      .set('Authorization', 'Bearer ' + token).expect(401);
  });

  it('role guard uses the current database role', async () => {
    const student = await seed('role-student', 'student');
    const moderator = await seed('role-admin', 'admin');
    const token = sign(moderator.id);

    await request(fixture.app.getHttpServer()).get(admin).expect(401);
    const denied = await request(fixture.app.getHttpServer()).get(admin)
      .set('Authorization', 'Bearer ' + sign(student.id)).expect(403);
    expect(denied.body.error.code).toBe('FORBIDDEN');

    await request(fixture.app.getHttpServer()).get(admin)
      .set('Authorization', 'Bearer ' + token).expect(200);
    await fixture.pool.query(
      'UPDATE nguoi_dung SET vaitro = $1 WHERE ma_nguoidung = $2', ['landlord', moderator.id],
    );
    await request(fixture.app.getHttpServer()).get(admin)
      .set('Authorization', 'Bearer ' + token).expect(403);
    await request(fixture.app.getHttpServer()).get(me)
      .set('Authorization', 'Bearer ' + token).expect(200, { id: moderator.id, role: 'landlord' });
  });

  it('allows guests on a declared public route', async () => {
    await request(fixture.app.getHttpServer()).get('/api/v1/auth-test/public').expect(200);
  });
});
