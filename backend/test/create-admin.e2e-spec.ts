import { spawnSync } from 'node:child_process';
import request from 'supertest';
import { createTestApp, samplePassword } from './test-app';

describe('Admin CLI', () => {
  let fixture: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    fixture = await createTestApp();
  });

  afterAll(async () => {
    await fixture?.close();
  });

  function create(email: string, password = samplePassword) {
    const npm = process.env.npm_execpath;
    if (!npm) {
      throw new Error('Run this suite using npm run test:e2e.');
    }
    return spawnSync(process.execPath, [npm, 'run', '--silent', 'admin:create'], {
      encoding: 'utf8', env: { ...process.env },
      input: JSON.stringify({ email, password }), timeout: 12000,
    });
  }

  it('createAdmin provisions an administrator who can log in', async () => {
    const email = fixture.email('new-admin');
    const result = create(' ' + email.toUpperCase() + ' ');
    expect({ status: result.status, stderr: result.stderr }).toEqual({ status: 0, stderr: '' });
    expect(result.stdout).not.toContain(samplePassword);
    expect(result.stdout).not.toContain(email);
    expect(result.stdout).not.toContain('$argon2');

    const response = await request(fixture.app.getHttpServer()).post('/api/v1/auth/login')
      .send({ email, password: samplePassword }).expect(200);
    expect(response.body.user).toEqual({ id: expect.any(String), role: 'admin' });
  });

  it('createAdmin refuses an existing account and preserves its role', async () => {
    const email = fixture.email('existing-student');
    await request(fixture.app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email, password: samplePassword, role: 'student' }).expect(201);
    const result = create(email);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Email đã được đăng ký.');
    expect(result.stderr).not.toContain(samplePassword);

    const response = await request(fixture.app.getHttpServer()).post('/api/v1/auth/login')
      .send({ email, password: samplePassword }).expect(200);
    expect(response.body.user.role).toBe('student');
  });

  it('createAdmin rejects a password outside account policy', () => {
    const result = create(fixture.email('invalid-admin'), 'short');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Dữ liệu tài khoản quản trị không hợp lệ.');
  });
});
