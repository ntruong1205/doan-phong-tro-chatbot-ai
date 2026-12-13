import { kan12Fixture } from './kan12-fixture';

describe('KAN-12 reporting', () => {
  let ctx: Awaited<ReturnType<typeof kan12Fixture>>;
  beforeAll(async () => { ctx = await kan12Fixture(); });
  afterAll(async () => { await ctx?.close(); });

  it('restricts submission and permits exactly the closed report transitions', async () => {
    const { api, auth, publish } = ctx;
    const listingId = await publish();
    const reason = 'Vi phạm quy tắc mẫu';
    const report = { targetType: 'listing', targetId: listingId, reason };
    await api.post('/api/v1/reports').send(report).expect(401);
    await api.post('/api/v1/reports').set(auth('owner')).send(report).expect(403);
    const response = await api.post('/api/v1/reports').set(auth('student')).send(report).expect(201);
    expect(response.body).toMatchObject({ status: 'new', targetId: listingId });
    const status = '/api/v1/admin/reports/' + response.body.id + '/status';
    await api.patch(status).set(auth('admin')).send({ status: 'in_progress', reason }).expect(200);
    const attempts = await Promise.all([
      api.patch(status).set(auth('admin')).send({ status: 'resolved', reason }),
      api.patch(status).set(auth('admin')).send({ status: 'resolved', reason }),
    ]);
    expect(attempts.map((result) => result.status).sort()).toEqual([200, 409]);
    await api.patch(status).set(auth('admin')).send({ status: 'in_progress', reason }).expect(409);

    const review = await api.post('/api/v1/listings/' + listingId + '/reviews').set(auth('otherStudent'))
      .send({ rating: 2, comment: 'Đánh giá mẫu' }).expect(201);
    const reviewReport = { targetType: 'review', targetId: review.body.id, reason };
    const reviewResponse = await api.post('/api/v1/reports').set(auth('student')).send(reviewReport).expect(201);
    await api.patch('/api/v1/admin/reports/' + reviewResponse.body.id + '/status').set(auth('admin'))
      .send({ status: 'resolved', reason }).expect(200);
    await api.post('/api/v1/admin/reviews/' + review.body.id + '/hide').set(auth('admin')).send({ reason }).expect(201);
    await api.post('/api/v1/reports').set(auth('student')).send(reviewReport).expect(404);
    await api.get('/api/v1/admin/reports').set(auth('student')).expect(403);
    const closed = await api.get('/api/v1/admin/reports').query({ status: 'resolved', pageSize: 20 }).set(auth('admin')).expect(200);
    expect(closed.body.items.map((row: { id: string }) => row.id)).toEqual(expect.arrayContaining([response.body.id, reviewResponse.body.id]));
    const log = await api.get('/api/v1/admin/handling-log').set(auth('admin')).expect(200);
    expect(log.body.items.filter((row: { targetId: string; targetType: string }) =>
      row.targetType === 'report' && row.targetId === response.body.id)).toHaveLength(2);
  });

  it('checks public eligibility again after waiting for a concurrent hide', async () => {
    const { api, auth, publish, pool } = ctx;
    const listingId = await publish();
    const writer = await pool.connect();
    try {
      await writer.query('BEGIN');
      await writer.query('UPDATE listings SET is_hidden=true WHERE id=$1', [listingId]);
      const inFlight = api.post('/api/v1/reports').set(auth('student'))
        .send({ targetType: 'listing', targetId: listingId, reason: 'Báo cáo đồng thời mẫu' }).then((result) => result);
      try {
        let blocked = false;
        for (let attempt = 0; attempt < 40 && !blocked; attempt++) {
          const pending = await pool.query("SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE wait_event_type='Lock' AND query LIKE 'SELECT l.id FROM listings l JOIN nguoi_dung%') AS blocked");
          blocked = pending.rows[0].blocked;
          if (!blocked) await new Promise((resolve) => setTimeout(resolve, 15));
        }
        expect(blocked).toBe(true);
      } finally {
        await writer.query('COMMIT');
        const result = await inFlight;
        expect(result.status).toBe(404);
        expect(result.body.error.code).toBe('LISTING_NOT_FOUND');
      }
    } finally {
      writer.release();
    }
  });
});
