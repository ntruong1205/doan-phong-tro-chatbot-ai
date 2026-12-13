import { kan12Fixture } from './kan12-fixture';

describe('Roomie API handoff', () => {
  let ctx: Awaited<ReturnType<typeof kan12Fixture>>;
  beforeAll(async () => { ctx = await kan12Fixture(); });
  afterAll(async () => { await ctx?.close(); });

  it('enforces admin visibility even when the owner tries to reopen', async () => {
    const { api, auth, publish } = ctx;
    const id = await publish();
    const path = '/api/v1/listings/' + id;
    await api.post(path + '/hide').set(auth('owner')).expect(201);
    await api.post(path + '/reopen').set(auth('otherOwner')).expect(404);
    await api.post(path + '/reopen').set(auth('owner')).expect(201);
    await api.get(path).expect(200);
    await api.patch('/api/v1/admin/listings/' + id).set(auth('admin'))
      .send({ hidden: true, reason: 'Mẫu vi phạm' }).expect(200);
    await api.post(path + '/reopen').set(auth('owner')).expect(404);
    await api.get(path).expect(404);
  });

  it('keeps contacts private and maps processing reports to the agreed status', async () => {
    const { api, auth, publish } = ctx;
    const id = await publish();
    const student = auth('student');
    await api.get('/api/v1/listings/' + id + '/contact').set(student).expect(200);
    await api.get('/api/v1/contacts/mine').set(auth('otherStudent')).expect(200, []);
    const logs = await api.get('/api/v1/contacts/mine').set(student).expect(200);
    expect(logs.body[0]).toEqual({ listingId: id, viewedAt: expect.any(String) });
    await api.post('/api/v1/favorites/' + id).set(student).expect(201);
    await api.delete('/api/v1/favorites/' + id).set(student).expect(200);
    const report = await api.post('/api/v1/reports').set(student)
      .send({ targetId: id, targetType: 'listing', reason: 'Mẫu', description: 'Mô tả mẫu' }).expect(201);
    await api.patch('/api/v1/admin/reports/' + report.body.id).set(auth('admin'))
      .send({ status: 'processing', reason: 'Đang kiểm tra' }).expect(200);
    const mine = await api.get('/api/v1/reports/mine').set(student).expect(200);
    expect(mine.body[0]).toMatchObject({ targetId: id, status: 'processing', description: 'Mô tả mẫu' });
    await api.get('/api/v1/admin/audit-logs').set(student).expect(403);
  });
});
