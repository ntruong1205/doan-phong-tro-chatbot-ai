import { verify } from 'argon2';
import request from 'supertest';
import { createTestApp, samplePassword } from './test-app';

describe('Account API', () => {
  let fixture: Awaited<ReturnType<typeof createTestApp>>;
  const route = '/api/v1/auth/register';

  beforeAll(async () => {
    fixture = await createTestApp();
  });
  afterAll(async () => {
    await fixture?.close();
  });

  it.each(['student', 'landlord'])('registers public role %s', async (role) => {
    const response = await request(fixture.app.getHttpServer()).post(route)
      .send({ email: fixture.email(role), password: samplePassword, role })
      .expect(201);

    expect(response.body).toEqual({ id: expect.any(String), role });
  });

  it('updates a profile and revokes the old session after changing password', async () => {
    const api = request(fixture.app.getHttpServer());
    const data = { email: fixture.email('profile'), password: samplePassword };
    await api.post(route).send({ ...data, role: 'student' }).expect(201);
    const session = await api.post('/api/v1/auth/login').send(data).expect(200);
    const auth = { Authorization: 'Bearer ' + session.body.accessToken };
    await api.patch('/api/v1/me').set(auth).send({ displayName: 'Sinh viên mẫu' }).expect(200);
    const me = await api.get('/api/v1/me').set(auth).expect(200);
    expect(me.body.displayName).toBe('Sinh viên mẫu');
    await api.patch('/api/v1/me/password').set(auth)
      .send({ currentPassword: samplePassword, newPassword: samplePassword + '2' }).expect(200);
    await api.get('/api/v1/me').set(auth).expect(401);
  });

  it('stores an Argon2id hash', async () => {
    const email = fixture.email('hash');
    await request(fixture.app.getHttpServer()).post(route)
      .send({ email, password: samplePassword, role: 'student' }).expect(201);
    const result = await fixture.pool.query<{ matkhau: string }>(
      'SELECT matkhau FROM nguoi_dung WHERE email = $1', [email],
    );
    const hash = result.rows[0].matkhau;
    expect(hash).toMatch(/^\$argon2id\$/);
    await expect(verify(hash, samplePassword)).resolves.toBe(true);
  });

  it.each([{ role: 'admin' }, { role: 'student', isAdmin: true }])(
    'rejects elevated or unknown registration fields %j',
    async (fields) => {
      const email = fixture.email('rejected');
      const response = await request(fixture.app.getHttpServer()).post(route)
        .send({ email, password: samplePassword, ...fields }).expect(400);
      expect(response.body.error).toMatchObject({
        code: 'VALIDATION_ERROR', requestId: expect.any(String),
      });
      const result = await fixture.pool.query('SELECT 1 FROM nguoi_dung WHERE email = $1', [email]);
      expect(result.rowCount).toBe(0);
    },
  );

  it.each([
    { email: 'invalid' },
    { password: 'a'.repeat(14) },
    { password: 'a'.repeat(129) },
  ])('rejects invalid email or password bounds %j', async (fields) => {
    const response = await request(fixture.app.getHttpServer()).post(route)
      .send({ email: fixture.email('bounds'), password: samplePassword, role: 'student', ...fields })
      .expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a reserved extra property before registration validation', async () => {
    const email = fixture.email('reserved-field');
    const result = await request(fixture.app.getHttpServer()).post(route)
      .send({ email, password: samplePassword, role: 'student', prototype: {} })
      .expect(400);
    expect(result.body.error.code).toBe('VALIDATION_ERROR');
    const rows = await fixture.pool.query('SELECT 1 FROM nguoi_dung WHERE email = $1', [email]);
    expect(rows.rowCount).toBe(0);
  });

  it('enforces registration uniqueness under concurrency', async () => {
    const email = fixture.email('race');
    const results = await Promise.all([email, ' ' + email.toUpperCase() + ' '].map((input) =>
      request(fixture.app.getHttpServer()).post(route)
        .send({ email: input, password: samplePassword, role: 'student' }),
    ));
    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
    expect(results.find((result) => result.status === 409)?.body.error.code)
      .toBe('EMAIL_ALREADY_REGISTERED');
  });
});
