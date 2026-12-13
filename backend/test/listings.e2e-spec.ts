import { randomUUID } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('Listing management and moderation', () => {
  const jwt = new JwtService();
  let fixture: Awaited<ReturnType<typeof createTestApp>>;
  let areaId: number;
  let amenityId: number;
  const ids: Record<string, { id: string; token: string }> = {};

  beforeAll(async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
    fixture = await createTestApp();
    const area = await fixture.pool.query('INSERT INTO areas(code,name) VALUES ($1,$2) RETURNING id', ['test-area-' + randomUUID(), 'Khu kiểm thử']);
    areaId = Number(area.rows[0].id);
    const amenity = await fixture.pool.query('INSERT INTO amenities(code,name) VALUES ($1,$2) RETURNING id', ['test-wifi-' + randomUUID(), 'Wi-Fi mẫu']);
    amenityId = Number(amenity.rows[0].id);
    for (const [name, role] of [['owner-a','landlord'], ['owner-b','landlord'], ['student','student'], ['admin','admin']]) {
      const id = randomUUID();
      await fixture.pool.query('INSERT INTO nguoi_dung(ma_nguoidung,email,matkhau,vaitro) VALUES ($1,$2,$3,$4)', [id, fixture.email(name), 'unused', role]);
      ids[name] = { id, token: jwt.sign({ sub: id }, { secret: process.env.JWT_SECRET, issuer: 'phongtro-api', audience: 'phongtro-clients', expiresIn: 900 }) };
    }
  });
  afterAll(async () => { await fixture?.close(); });

  const auth = (name: string) => ({ Authorization: 'Bearer ' + ids[name].token });
  const input = (overrides = {}) => ({ areaId, title: 'Phòng mẫu', description: 'Mô tả mẫu', monthlyRentVnd: 2500000,
    sizeM2: 20, address: 'Địa chỉ giả', latitude: 10.75, longitude: 106.66, contact: 'owner@example.invalid',
    imageKeys: ['mock/listing.jpg'], amenityIds: [amenityId], ...overrides });

  it('creates under authenticated owner, forbids forged ownership and exposes only approved latest version', async () => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth('owner-a'))
      .send({ ...input(), ownerId: ids['owner-b'].id }).expect(400);
    expect(created.body.error.code).toBe('VALIDATION_ERROR');
    const listing = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    expect(listing.body.status).toBe('pending_review');
    await app.get('/api/v1/listings').expect(200, []);
    await app.get('/api/v1/listings/' + listing.body.id).expect(404);
    const version = await fixture.pool.query('SELECT id,contact_encrypted FROM listing_versions WHERE listing_id=$1', [listing.body.id]);
    expect(version.rows[0].contact_encrypted).not.toBe('owner@example.invalid');
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/approve').set(auth('admin')).expect(201);
    const filtered = await app.get(`/api/v1/listings?areaId=${areaId}&minRent=2500000&maxRent=2500000&amenityIds=${amenityId}`).expect(200);
    expect(filtered.body.map((item: { id: string }) => item.id)).toContain(listing.body.id);
    const publicListing = await app.get('/api/v1/listings/' + listing.body.id).expect(200);
    expect(publicListing.body.contact).toBeUndefined();
    await app.patch('/api/v1/listings/' + listing.body.id).set(auth('owner-a')).send({ monthlyRentVnd: 2600000 }).expect(200);
    await app.get('/api/v1/listings/' + listing.body.id).expect(404);
    await app.get('/api/v1/listings').expect(200, []);
  });

  it('enforces ownership, role and reason; audit is atomic with moderation', async () => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    const version = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [created.body.id]);
    await app.patch('/api/v1/listings/' + created.body.id).set(auth('owner-b')).send({ title: 'Chiếm tin' }).expect(404);
    await app.post('/api/v1/listings/' + created.body.id + '/hide').set(auth('student')).expect(403);
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/reject').set(auth('admin')).send({ reason: '   ' }).expect(400);
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/reject').set(auth('student')).send({ reason: 'Lý do' }).expect(403);
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/reject').set(auth('admin')).send({ reason: 'Thiếu ảnh' }).expect(201);
    const logs = await fixture.pool.query('SELECT moderator_id,decision,reason,(decided_at IS NOT NULL) AS has_time FROM moderation_logs WHERE version_id=$1', [version.rows[0].id]);
    expect(logs.rows).toEqual([{ moderator_id: ids.admin.id, decision: 'rejected', reason: 'Thiếu ảnh', has_time: true }]);
    const raceListing = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    const raceVersion = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [raceListing.body.id]);
    const concurrent = await Promise.all([
      app.post('/api/v1/listings/moderation/' + raceVersion.rows[0].id + '/approve').set(auth('admin')),
      app.post('/api/v1/listings/moderation/' + raceVersion.rows[0].id + '/reject').set(auth('admin')).send({ reason: 'Lý do khác' }),
    ]);
    expect(concurrent.map((result) => result.status).sort()).toEqual([201, 409]);
  });

  it('rolls back status when audit insertion fails', async () => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    const version = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [created.body.id]);
    await fixture.pool.query(`CREATE OR REPLACE FUNCTION fail_kan76_audit() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic audit failure'; END $$`);
    await fixture.pool.query('CREATE TRIGGER fail_kan76_audit BEFORE INSERT ON moderation_logs FOR EACH ROW EXECUTE FUNCTION fail_kan76_audit()');
    try {
      await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/approve').set(auth('admin')).expect(500);
      const state = await fixture.pool.query('SELECT status FROM listing_versions WHERE id=$1', [version.rows[0].id]);
      const audit = await fixture.pool.query('SELECT 1 FROM moderation_logs WHERE version_id=$1', [version.rows[0].id]);
      expect(state.rows[0].status).toBe('pending_review');
      expect(audit.rowCount).toBe(0);
    } finally {
      await fixture.pool.query('DROP TRIGGER IF EXISTS fail_kan76_audit ON moderation_logs');
      await fixture.pool.query('DROP FUNCTION IF EXISTS fail_kan76_audit()');
    }
  });

  it('keeps one KAN-73 account table and enforces listing database constraints', async () => {
    const tables = await fixture.pool.query("SELECT to_regclass('public.users') AS old_users, to_regclass('public.nguoi_dung') AS current_users");
    expect(tables.rows[0]).toEqual({ old_users: null, current_users: 'nguoi_dung' });
    const created = await request(fixture.app.getHttpServer()).post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    const version = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [created.body.id]);
    await expect(fixture.pool.query('UPDATE listing_versions SET monthly_rent_vnd=0 WHERE id=$1', [version.rows[0].id]))
      .rejects.toMatchObject({ code: '23514' });
    await expect(fixture.pool.query("INSERT INTO listings(owner_id) VALUES ('00000000-0000-0000-0000-000000000000')"))
      .rejects.toMatchObject({ code: '23503' });
  });
});
