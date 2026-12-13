import { samplePassword } from './test-app';
import { kan12Fixture } from './kan12-fixture';

describe('KAN-12 account moderation', () => {
  let ctx: Awaited<ReturnType<typeof kan12Fixture>>;
  beforeAll(async () => { ctx = await kan12Fixture(); });
  afterAll(async () => { await ctx?.close(); });

  it('suspends public listings and retires old sessions across unlock', async () => {
    const { api, auth, publish, users, pool, areaId } = ctx;
    const restored = await publish();
    const hidden = await publish();
    const other = await publish('otherOwner');
    const lock = '/api/v1/admin/accounts/' + users.owner.id;
    await api.post(lock + '/lock').send({ reason: 'Báo cáo mẫu' }).expect(401);
    await api.post(lock + '/lock').set(auth('student')).send({ reason: 'Báo cáo mẫu' }).expect(403);
    await api.post(lock + '/lock').set(auth('admin')).send({ reason: ' ' }).expect(400);
    await api.post(lock + '/lock').set(auth('admin')).send({ reason: 'Báo cáo mẫu' }).expect(201);
    await api.get('/api/v1/me').set(auth('owner')).expect(401);
    await api.post('/api/v1/auth/login').send({ email: users.owner.email, password: samplePassword }).expect(401);
    await api.get('/api/v1/listings/' + restored).expect(404);
    await api.get('/api/v1/listings/' + restored + '/contact').set(auth('student')).expect(404);
    await api.put('/api/v1/listings/' + restored + '/favorite').set(auth('student')).expect(404);
    const during = await api.get('/api/v1/listings').query({ areaId }).expect(200);
    expect(during.body.map((item: { id: string }) => item.id)).toEqual([other]);
    const adminDuring = await api.get('/api/v1/admin/listings').set(auth('admin')).expect(200);
    expect(adminDuring.body.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: restored, hidden: false, public: false }),
      expect.objectContaining({ id: other, hidden: false, public: true }),
    ]));

    await api.post('/api/v1/admin/listings/' + hidden + '/hide').set(auth('admin')).send({ reason: 'Tin vi phạm mẫu' }).expect(201);
    await api.post(lock + '/unlock').set(auth('admin')).send({ reason: 'Đã xác minh mẫu' }).expect(201);
    await api.get('/api/v1/me').set(auth('owner')).expect(401);
    const login = await api.post('/api/v1/auth/login').send({ email: users.owner.email, password: samplePassword }).expect(200);
    await api.get('/api/v1/me').set('Authorization', 'Bearer ' + login.body.accessToken).expect(200);
    await api.get('/api/v1/listings/' + restored).expect(200);
    await api.get('/api/v1/listings/' + hidden).expect(404);
    const adminAfter = await api.get('/api/v1/admin/listings').set(auth('admin')).expect(200);
    expect(adminAfter.body.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: restored, hidden: false, public: true }),
      expect.objectContaining({ id: hidden, hidden: true, public: false }),
    ]));
    const audit = await pool.query(
      'SELECT action, reason, actor_id, occurred_at FROM handling_logs WHERE actor_id=$1 ORDER BY id', [users.admin.id],
    );
    expect(audit.rows.map((row) => [row.action, row.reason])).toEqual([
      ['lock_account', 'Báo cáo mẫu'], ['hide_listing', 'Tin vi phạm mẫu'], ['unlock_account', 'Đã xác minh mẫu'],
    ]);
    expect(audit.rows.every((row) => row.actor_id === users.admin.id && row.occurred_at instanceof Date)).toBe(true);
  });
});
