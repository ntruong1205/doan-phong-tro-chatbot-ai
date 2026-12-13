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
    for (const [name, role] of [['owner-a','landlord'], ['owner-b','landlord'], ['student','student'], ['student-b','student'], ['admin','admin']]) {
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
  const publish = async (owner: 'owner-a' | 'owner-b', overrides = {}) => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth(owner)).send(input(overrides)).expect(201);
    const version = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [created.body.id]);
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/approve').set(auth('admin')).expect(201);
    return { id: created.body.id as string, versionId: String(version.rows[0].id) };
  };

  it('creates under authenticated owner, forbids forged ownership and exposes only approved latest version', async () => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth('owner-a'))
      .send({ ...input(), ownerId: ids['owner-b'].id }).expect(400);
    expect(created.body.error.code).toBe('VALIDATION_ERROR');
    await app.post('/api/v1/listings').set(auth('owner-a')).send(input({ imageKeys: ['../secret'] })).expect(400);
    await app.post('/api/v1/listings').set(auth('owner-a')).send(input({ amenityIds: [amenityId, amenityId] })).expect(400);
    const listing = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    expect(listing.body.status).toBe('pending_review');
    await app.get('/api/v1/listings/mine').set(auth('owner-b')).expect(200, []);
    await app.get('/api/v1/listings/mine').set(auth('student')).expect(403);
    const own = await app.get('/api/v1/listings/mine').set(auth('owner-a')).expect(200);
    expect(own.body[0].id).toBe(listing.body.id);
    await app.get('/api/v1/listings').expect(200, []);
    await app.get('/api/v1/listings/' + listing.body.id).expect(404);
    const version = await fixture.pool.query('SELECT id,contact_encrypted FROM listing_versions WHERE listing_id=$1', [listing.body.id]);
    const queue = '/api/v1/listings/moderation/pending';
    await app.get(queue).set(auth('owner-a')).expect(403);
    const pending = await app.get(queue).set(auth('admin')).expect(200);
    expect(pending.body[0]).toMatchObject({
      id: listing.body.id, versionId: String(version.rows[0].id), submittedAt: expect.any(String),
    });
    expect(pending.body[0].contact).toBeUndefined();
    expect(version.rows[0].contact_encrypted).not.toBe('owner@example.invalid');
    await app.post('/api/v1/listings/moderation/' + version.rows[0].id + '/approve').set(auth('admin')).expect(201);
    const filtered = await app.get(`/api/v1/listings?areaId=${areaId}&minRent=2500000&maxRent=2500000&amenityIds=${amenityId}`).expect(200);
    expect(filtered.body.map((item: { id: string }) => item.id)).toContain(listing.body.id);
    await app.get('/api/v1/listings?bounds=1,2,3').expect(400);
    await app.get('/api/v1/listings?bounds=0,0,1,1').expect(200, []);
    const search = await app.get('/api/v1/listings').query({ q: 'mẫu', bounds: '106,10,107,11', minSize: 20, pageSize: 1 }).expect(200);
    expect(search.body[0].id).toBe(listing.body.id);
    const publicListing = await app.get('/api/v1/listings/' + listing.body.id).expect(200);
    expect(publicListing.body.contact).toBeUndefined();
    await app.patch('/api/v1/listings/' + listing.body.id).set(auth('owner-a')).send({ monthlyRentVnd: 2600000 }).expect(200);
    await app.get('/api/v1/listings/' + listing.body.id).expect(404);
    await app.get('/api/v1/listings').expect(200, []);
  });

  it('rechecks the version after a concurrent approval before editing a critical field', async () => {
    const app = request(fixture.app.getHttpServer());
    const created = await app.post('/api/v1/listings').set(auth('owner-a')).send(input()).expect(201);
    const { rows: [version] } = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [created.body.id]);
    const client = await fixture.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("UPDATE listing_versions SET status='approved' WHERE id=$1", [version.id]);
      const pending = app.patch('/api/v1/listings/' + created.body.id).set(auth('owner-a')).send({ monthlyRentVnd: 3100000 }).then(result => result);
      let waiting = false;
      for (let attempt = 0; attempt < 100 && !waiting; attempt++) {
        const result = await fixture.pool.query("SELECT 1 FROM pg_stat_activity WHERE wait_event_type='Lock' AND query LIKE '%listing_versions%' AND pid <> pg_backend_pid()");
        waiting = result.rowCount! > 0;
        if (!waiting) await new Promise(resolve => setTimeout(resolve, 50));
      }
      expect(waiting).toBe(true);
      await client.query('COMMIT');
      const response = await pending;
      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ status: 'pending_review', public: false, version: 2 });
      await app.get('/api/v1/listings/' + created.body.id).expect(404);
      const versions = await fixture.pool.query('SELECT status, monthly_rent_vnd FROM listing_versions WHERE listing_id=$1 ORDER BY version_no', [created.body.id]);
      expect(versions.rows.map(row => [row.status, String(row.monthly_rent_vnd)])).toEqual([['approved', '2500000'], ['pending_review', '3100000']]);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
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

  it('combines area, inclusive price bounds, and repeated amenity IDs with AND; hides unpublished listings', async () => {
    const app = request(fixture.app.getHttpServer());
    const extraAmenity = await fixture.pool.query('INSERT INTO amenities(code,name) VALUES ($1,$2) RETURNING id', ['test-kitchen-' + randomUUID(), 'Bếp mẫu']);
    const otherArea = await fixture.pool.query('INSERT INTO areas(code,name) VALUES ($1,$2) RETURNING id', ['test-other-area-' + randomUUID(), 'Khu khác']);
    const matching = await publish('owner-a', { monthlyRentVnd: 2000000, amenityIds: [amenityId, Number(extraAmenity.rows[0].id)] });
    await publish('owner-a', { monthlyRentVnd: 2000000, amenityIds: [amenityId] });
    await publish('owner-b', { areaId: Number(otherArea.rows[0].id), monthlyRentVnd: 2000000, amenityIds: [amenityId, Number(extraAmenity.rows[0].id)] });
    const query = `/api/v1/listings?areaId=${areaId}&minPrice=2000000&maxPrice=2000000&amenityIds=${amenityId}&amenityIds=${extraAmenity.rows[0].id}`;
    const result = await app.get(query).expect(200);
    expect(result.body.map((row: { id: string }) => row.id)).toEqual([matching.id]);
    const legacy = await app.get(`/api/v1/listings?areaId=${areaId}&minRent=2000000&maxRent=2000000&amenityIds=${amenityId},${extraAmenity.rows[0].id}`).expect(200);
    expect(legacy.body.map((row: { id: string }) => row.id)).toEqual([matching.id]);
    await app.get('/api/v1/listings?minPrice=3000000&maxPrice=2000000').expect(400);
    await app.get('/api/v1/listings?areaId=invalid').expect(400);
    await app.get('/api/v1/listings?minPrice=2000000&minRent=2000000').expect(400);
    const pending = await app.post('/api/v1/listings').set(auth('owner-a')).send(input({ monthlyRentVnd: 2000000, amenityIds: [amenityId, Number(extraAmenity.rows[0].id)] })).expect(201);
    const afterPending = await app.get('/api/v1/listings?areaId=' + areaId + '&minPrice=2000000&maxPrice=2000000&amenityIds=' + amenityId + '&amenityIds=' + extraAmenity.rows[0].id).expect(200);
    expect(afterPending.body.map((row: { id: string }) => row.id)).toEqual([matching.id]);
    await app.get('/api/v1/listings/' + pending.body.id).expect(404);
    await app.get(`/api/v1/listings/${pending.body.id}/contact`).set(auth('student')).expect(404);
    await app.put(`/api/v1/listings/${pending.body.id}/favorite`).set(auth('student')).expect(404);
    const rejected = await app.post('/api/v1/listings').set(auth('owner-a')).send(input({ monthlyRentVnd: 2000000 })).expect(201);
    const rejectedVersion = await fixture.pool.query('SELECT id FROM listing_versions WHERE listing_id=$1', [rejected.body.id]);
    await app.post(`/api/v1/listings/moderation/${rejectedVersion.rows[0].id}/reject`).set(auth('admin')).send({ reason: 'Dữ liệu mẫu bị từ chối' }).expect(201);
    await app.get(`/api/v1/listings/${rejected.body.id}/contact`).set(auth('student')).expect(404);
  });

  it('updates a public map pin only for its owner and keeps list and detail coordinates aligned', async () => {
    const app = request(fixture.app.getHttpServer());
    const listing = await publish('owner-a');
    await app.patch(`/api/v1/listings/${listing.id}/location`).set(auth('owner-b')).send({ latitude: 10.8, longitude: 106.8 }).expect(403);
    await app.patch('/api/v1/listings/99999999/location').set(auth('owner-a')).send({ latitude: 10.8, longitude: 106.8 }).expect(404);
    await app.patch(`/api/v1/listings/${listing.id}/location`).set(auth('student')).send({ latitude: 10.8, longitude: 106.8 }).expect(403);
    await app.patch(`/api/v1/listings/${listing.id}/location`).send({ latitude: 10.8, longitude: 106.8 }).expect(401);
    await app.patch(`/api/v1/listings/${listing.id}/location`).set(auth('owner-a')).send({ latitude: 91, longitude: 106.8 }).expect(400);
    await app.patch(`/api/v1/listings/${listing.id}/location`).set(auth('owner-a')).send({ latitude: 10.8, longitude: 106.8 }).expect(200);
    const detail = await app.get(`/api/v1/listings/${listing.id}`).expect(200);
    expect(Number(detail.body.latitude)).toBeCloseTo(10.8, 5);
    expect(Number(detail.body.longitude)).toBeCloseTo(106.8, 5);
    const list = await app.get(`/api/v1/listings?areaId=${areaId}&minPrice=2500000&maxPrice=2500000`).expect(200);
    const listed = list.body.find((row: { id: string }) => row.id === listing.id);
    expect(Number(listed.latitude)).toBeCloseTo(10.8, 5);
    expect(Number(listed.longitude)).toBeCloseTo(106.8, 5);
  });

  it('saves and removes favorites idempotently and isolates each student account', async () => {
    const app = request(fixture.app.getHttpServer());
    const listing = await publish('owner-a');
    await app.get('/api/v1/me/favorites').expect(401);
    await app.put(`/api/v1/listings/${listing.id}/favorite`).set(auth('owner-a')).expect(403);
    await app.put(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(200, { listingId: listing.id, saved: true });
    await Promise.all([
      app.put(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(200),
      app.put(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(200),
    ]);
    const favorites = await app.get('/api/v1/me/favorites').set(auth('student')).expect(200);
    expect(favorites.body.map((row: { id: string }) => row.id)).toEqual([listing.id]);
    await app.get('/api/v1/me/favorites').set(auth('student-b')).expect(200, []);
    await app.get('/api/v1/me/favorites').set(auth('owner-b')).expect(403);
    await app.get('/api/v1/me/favorites').set(auth('owner-a')).expect(403);
    const count = await fixture.pool.query('SELECT count(*)::int AS count FROM favorites WHERE student_id=$1 AND listing_id=$2', [ids.student.id, listing.id]);
    expect(count.rows[0].count).toBe(1);
    await expect(fixture.pool.query('INSERT INTO favorites(student_id,listing_id) VALUES ($1,$2)', [ids.student.id, '99999999']))
      .rejects.toMatchObject({ code: '23503' });
    await app.delete(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(200, { listingId: listing.id, saved: false });
    await app.delete(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(200, { listingId: listing.id, saved: false });
    await app.get('/api/v1/me/favorites').set(auth('student')).expect(200, []);
    await app.put('/api/v1/listings/99999999/favorite').set(auth('student')).expect(404);
  });

  it('requires a student login for contact and keeps contact requests private to the student and listing owner', async () => {
    const app = request(fixture.app.getHttpServer());
    const listing = await publish('owner-a');
    await app.get(`/api/v1/listings/${listing.id}/contact`).expect(401);
    await app.get(`/api/v1/listings/${listing.id}/contact`).set(auth('owner-a')).expect(403);
    await app.get(`/api/v1/listings/${listing.id}/contact`).set(auth('student')).expect(200, { contact: 'owner@example.invalid' });
    await app.get(`/api/v1/listings/${listing.id}`).expect(200).then((res) => expect(res.body.contact).toBeUndefined());
    await app.post(`/api/v1/listings/${listing.id}/contact-requests`).send({ message: 'Mẫu liên hệ' }).expect(401);
    await app.post(`/api/v1/listings/${listing.id}/contact-requests`).set(auth('student')).send({ message: '  ' }).expect(400);
    await app.post(`/api/v1/listings/${listing.id}/contact-requests`).set(auth('student')).send({ message: '😀'.repeat(301) }).expect(400);
    const created = await app.post(`/api/v1/listings/${listing.id}/contact-requests`).set(auth('student')).send({ message: 'Mẫu liên hệ' }).expect(201);
    expect(created.body).toMatchObject({ listingId: listing.id, status: 'pending' });
    const studentRequests = await app.get('/api/v1/me/contact-requests').set(auth('student')).expect(200);
    expect(studentRequests.body.map((row: { requestId: string }) => row.requestId)).toEqual([created.body.requestId]);
    await app.get('/api/v1/me/contact-requests').set(auth('student-b')).expect(200, []);
    await app.get('/api/v1/me/contact-requests').set(auth('owner-a')).expect(403);
    const landlordRequests = await app.get('/api/v1/landlord/contact-requests').set(auth('owner-a')).expect(200);
    expect(landlordRequests.body.map((row: { requestId: string }) => row.requestId)).toEqual([created.body.requestId]);
    await app.get('/api/v1/landlord/contact-requests').set(auth('owner-b')).expect(200, []);
    await app.get('/api/v1/landlord/contact-requests').set(auth('student')).expect(403);
    await app.get(`/api/v1/listings/99999999/contact`).set(auth('student')).expect(404);
    await app.get(`/api/v1/listings/99999999/contact`).expect(401);
  });

  it('does not expose contact or accept favorites/contact requests for unavailable or hidden listings', async () => {
    const app = request(fixture.app.getHttpServer());
    const listing = await publish('owner-a');
    await app.patch(`/api/v1/listings/${listing.id}/availability`).set(auth('owner-a')).send({ available: false }).expect(200);
    await app.get(`/api/v1/listings/${listing.id}/contact`).set(auth('student')).expect(404);
    await app.put(`/api/v1/listings/${listing.id}/favorite`).set(auth('student')).expect(404);
    await app.post(`/api/v1/listings/${listing.id}/contact-requests`).set(auth('student')).send({ message: 'Mẫu' }).expect(404);
    await app.patch(`/api/v1/listings/${listing.id}/availability`).set(auth('owner-a')).send({ available: true }).expect(200);
    await app.post(`/api/v1/listings/${listing.id}/hide`).set(auth('owner-a')).expect(201);
    await app.get(`/api/v1/listings/${listing.id}/contact`).set(auth('student')).expect(404);
  });
});
