import { kan12Fixture } from './kan12-fixture';

describe('KAN-12 reviews', () => {
  let ctx: Awaited<ReturnType<typeof kan12Fixture>>;
  beforeAll(async () => { ctx = await kan12Fixture(); });
  afterAll(async () => { await ctx?.close(); });

  it('enforces one review per student and counts only visible reviews', async () => {
    const { api, auth, publish } = ctx;
    const listing = await publish();
    const path = '/api/v1/listings/' + listing + '/reviews';
    const good = { rating: 5, comment: 'Nhận xét mẫu tốt' };
    await api.post(path).send(good).expect(401);
    await api.post(path).set(auth('owner')).send(good).expect(403);
    await api.post(path).set(auth('student')).send({ ...good, rating: 1.5 }).expect(400);
    await api.post(path).set(auth('student')).send({ ...good, rating: 6 }).expect(400);
    await api.post(path).set(auth('student')).send({ ...good, comment: ' ' }).expect(400);
    const results = await Promise.all([
      api.post(path).set(auth('student')).send(good),
      api.post(path).set(auth('student')).send(good),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const edit = { ...good, listingId: String(listing) };
    await api.patch('/api/v1/reviews').set(auth('otherStudent')).send(edit).expect(404);
    await api.patch('/api/v1/reviews').set(auth('student')).send({ ...edit, comment: 'Đã sửa' }).expect(200);
    const mine = await api.get('/api/v1/reviews/mine').set(auth('student')).expect(200);
    expect(mine.body[0].comment).toBe('Đã sửa');
    const low = await api.post(path).set(auth('otherStudent')).send({ rating: 1, comment: 'Mẫu thấp' }).expect(201);
    const before = await api.get(path).expect(200);
    expect(before.body).toMatchObject({ averageRating: 3, sampleSize: 2 });
    expect(before.body.items.find((row: { id: string }) => row.id === low.body.id)).not.toHaveProperty('authorId');
    const admin = await api.get('/api/v1/admin/reviews').set(auth('admin')).expect(200);
    expect(admin.body.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: low.body.id, authorId: ctx.users.otherStudent.id }),
    ]));
    await api.post('/api/v1/admin/reviews/' + low.body.id + '/hide').set(auth('admin')).send({ reason: 'Vi phạm mẫu' }).expect(201);
    const after = await api.get(path).expect(200);
    expect(after.body).toMatchObject({ averageRating: 5, sampleSize: 1 });
    expect(after.body.items.map((item: { id: string }) => item.id)).not.toContain(low.body.id);
    await api.post(path).set(auth('otherStudent')).send(good).expect(409);
    await api.post('/api/v1/admin/listings/' + listing + '/hide').set(auth('admin')).send({ reason: 'Ẩn tin mẫu' }).expect(201);
    await api.get(path).expect(404);
    await api.post(path).set(auth('student')).send(good).expect(404);
  });
});
