import { kan12Fixture } from './kan12-fixture';

describe('KAN-12 admin statistics', () => {
  let ctx: Awaited<ReturnType<typeof kan12Fixture>>;
  beforeAll(async () => { ctx = await kan12Fixture(); });
  afterAll(async () => { await ctx?.close(); });

  it('uses the declared event clocks, excludes locked prices and keeps historical favorite events', async () => {
    const { api, auth, users, publish, pool, areaId } = ctx;
    const from = '2030-01-01T00:00:00.000Z';
    const to = '2030-01-02T00:00:00.000Z';
    const listing = await publish('owner', 2500000);
    await api.patch('/api/v1/listings/' + listing).set(auth('owner')).send({ monthlyRentVnd: 3500000 }).expect(200);
    const versions = await pool.query('SELECT id FROM listing_versions WHERE listing_id=$1 ORDER BY version_no', [listing]);
    await api.post('/api/v1/listings/moderation/' + versions.rows[1].id + '/approve').set(auth('admin')).expect(201);
    const lockedListing = await publish('otherOwner', 1100000);
    const futureListing = await publish('owner', 9000000);
    await pool.query('UPDATE listings SET created_at=$2 WHERE id=ANY($1::bigint[])', [[listing, lockedListing], from]);
    await pool.query('UPDATE listings SET created_at=$2 WHERE id=$1', [futureListing, to]);
    await pool.query("UPDATE listing_versions SET submitted_at=$2::timestamptz - (CASE WHEN version_no=1 THEN interval '1 hour' ELSE interval '3 hours' END) WHERE listing_id=$1", [listing, from]);
    await pool.query('UPDATE moderation_logs SET decided_at=$2 WHERE version_id IN (SELECT id FROM listing_versions WHERE listing_id=$1)', [listing, from]);
    await api.post('/api/v1/admin/accounts/' + users.otherOwner.id + '/lock').set(auth('admin')).send({ reason: 'Kiểm thử mẫu' }).expect(201);

    const favorite = '/api/v1/listings/' + listing + '/favorite';
    await api.put(favorite).set(auth('student')).expect(200);
    await api.put(favorite).set(auth('student')).expect(200);
    await api.delete(favorite).set(auth('student')).expect(200);
    await api.put(favorite).set(auth('student')).expect(200);
    await api.delete(favorite).set(auth('student')).expect(200);
    const contact = await api.post('/api/v1/listings/' + listing + '/contact-requests').set(auth('student')).send({ message: 'Liên hệ mẫu' }).expect(201);
    const report = await api.post('/api/v1/reports').set(auth('student')).send({ targetType: 'listing', targetId: listing, reason: 'Báo cáo mẫu' }).expect(201);
    await pool.query('UPDATE contact_requests SET created_at=$2 WHERE id=$1', [contact.body.requestId, from]);
    await pool.query('UPDATE violation_reports SET created_at=$2 WHERE id=$1', [report.body.id, from]);

    const path = '/api/v1/admin/stats';
    await api.get(path).query({ from, to }).expect(401);
    await api.get(path).query({ from, to }).set(auth('student')).expect(403);
    await api.get(path).query({ from, to: from }).set(auth('admin')).expect(400);
    await api.get(path).query({ from: '2030-02-31T00:00:00Z', to }).set(auth('admin')).expect(400);
    await api.get(path).query({ from: from.substring(0, 10), to }).set(auth('admin')).expect(400);
    await pool.query('UPDATE favorite_events SET occurred_at=$2 WHERE listing_id=$1', [listing, from]);

    const response = await api.get(path).query({ from, to }).set(auth('admin')).expect(200);
    expect(response.body.listingCounts).toEqual([{ areaId: String(areaId), areaName: 'Khu mẫu KAN-12', status: 'approved', count: 2 }]);
    expect(response.body.roomPrices).toEqual({ sampleSize: 1, averageVnd: 3500000 });
    expect(response.body.reviewTime).toEqual({ sampleSize: 2, averageSeconds: 7200 });
    expect(response.body.interactions).toEqual({ saveCount: 2, contactCount: 1 });
    expect(response.body.reportCounts).toContainEqual({ status: 'new', count: 1 });
    expect(response.body.chatUsage).toEqual({ status: 'unavailable', count: null });

    const empty = await api.get(path).query({ from: '2030-01-04T00:00:00Z', to: '2030-01-05T00:00:00Z' }).set(auth('admin')).expect(200);
    expect(empty.body.roomPrices).toEqual({ sampleSize: 0, averageVnd: null });
    expect(empty.body.reviewTime).toEqual({ sampleSize: 0, averageSeconds: null });
    expect(empty.body.interactions).toEqual({ saveCount: 0, contactCount: 0 });
  });
});
