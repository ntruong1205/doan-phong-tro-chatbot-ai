import { randomUUID } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { createTestApp, samplePassword } from './test-app';

export async function kan12Fixture() {
  process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
  const fixture = await createTestApp();
  const api = request(fixture.app.getHttpServer());
  const area = await fixture.pool.query(
    'INSERT INTO areas(code,name) VALUES ($1,$2) RETURNING id', [randomUUID(), 'Khu mẫu KAN-12'],
  );
  const areaId = Number(area.rows[0].id);
  const users = {} as Record<'admin' | 'owner' | 'otherOwner' | 'student' | 'otherStudent', { id: string; token: string; email: string }>;
  for (const [name, role] of [['admin', 'admin'], ['owner', 'landlord'], ['otherOwner', 'landlord'], ['student', 'student'], ['otherStudent', 'student']] as const) {
    const email = fixture.email(name);
    if (role === 'admin') {
      const id = randomUUID();
      await fixture.pool.query('INSERT INTO nguoi_dung(ma_nguoidung,email,matkhau,vaitro) VALUES ($1,$2,$3,$4)', [id,email,'unused',role]);
      const token = new JwtService().sign({ sub: id }, { secret: process.env.JWT_SECRET, issuer: 'phongtro-api', audience: 'phongtro-clients', expiresIn: 900 });
      users[name] = { id, token, email };
    } else {
      const created = await api.post('/api/v1/auth/register').send({ email, role, password: samplePassword }).expect(201);
      const login = await api.post('/api/v1/auth/login').send({ email, password: samplePassword }).expect(200);
      users[name] = { id: created.body.id, token: login.body.accessToken, email };
    }
  }
  const auth = (name: keyof typeof users) => ({ Authorization: 'Bearer ' + users[name].token });
  async function publish(name: 'owner' | 'otherOwner' = 'owner', price = 2500000) {
    const listing = await api.post('/api/v1/listings').set(auth(name)).send({
      areaId, title: 'Phòng mẫu', description: 'Mô tả mẫu', monthlyRentVnd: price, sizeM2: 20,
      address: 'Địa chỉ mẫu', latitude: 10.75, longitude: 106.66, contact: 'owner@example.invalid',
      imageKeys: ['mock/kan12.jpg'],
    }).expect(201);
    const version = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [listing.body.id]);
    await api.post('/api/v1/listings/moderation/' + version.rows[0].id + '/approve').set(auth('admin')).expect(201);
    return listing.body.id as string;
  }
  async function close() {
    try {
      const tables = await fixture.pool.query("SELECT to_regclass('handling_logs') AS name");
      if (tables.rows[0].name) {
        await fixture.pool.query('DELETE FROM handling_logs WHERE actor_id=$1', [users.admin.id]);
      }
    } finally {
      await fixture.close();
    }
  }
  return { ...fixture, api, areaId, users, auth, publish, close };
}
