import { kan12Fixture } from './kan12-fixture';
import { classify, extract, fold } from '../src/chat/intent';

beforeEach(() => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GROQ_API_KEY;
});

it('uses Gemini with generic keywords only and handles quota errors', async () => {
  process.env.GEMINI_API_KEY = 'sample-only';
  const mock = jest.spyOn(global, 'fetch').mockResolvedValueOnce(Response.json({
    candidates: [{ content: { parts: [{ text: '{"roomType":"studio","rooms":[1]}' }] } }],
  })).mockResolvedValueOnce(new Response(null, { status: 429 }));
  try {
    expect(await classify('tim studio sample@example.invalid')).toEqual({ roomType: 'studio' });
    expect(mock.mock.calls[0][0]).toMatch(/^https:\/\/generativelanguage\.googleapis\.com\/.*:generateContent$/);
    expect(mock.mock.calls[0][1]?.body).not.toContain('example.invalid');
    expect(await classify('tim phong')).toEqual({});
  } finally {
    mock.mockRestore();
    delete process.env.GEMINI_API_KEY;
  }
});

it('extracts Vietnamese rental filters and ignores untrusted model fields', async () => {
  expect(extract(fold('Studio dưới 3,5 triệu, 20m²'), [], []))
    .toMatchObject({ maxRent: '3499999', minSize: '20', roomType: 'studio' });
  process.env.GROQ_API_KEY = 'sample-only';
  const mock = jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
    choices: [{ message: { content: '{"sort":"newest","rooms":[999],"roomType":"invalid"}' } }],
  }));
  try {
    expect(await classify('tim phong sample@example.invalid')).toEqual({ sort: 'newest' });
    expect(mock.mock.calls[0][1]?.body).not.toContain('example.invalid');
    mock.mockRejectedValueOnce(new Error('timeout'));
    expect(await classify('tim phong')).toEqual({});
  } finally {
    mock.mockRestore();
    delete process.env.GROQ_API_KEY;
  }
});

it('uses public rooms, isolates history and requires one confirmation per action', async () => {
  delete process.env.GROQ_API_KEY;
  const ctx = await kan12Fixture();
  const { api, auth } = ctx;
  try {
    const id = await ctx.publish();
    const path = '/api/v1/chat/messages';
    const send = (message: string, conversationId?: string) =>
      api.post(path).set(auth('student')).send({ conversationId, message });
    await api.post(path).set(auth('owner')).send({ message: 'Mẫu' }).expect(403);
    const search = await send('Tìm phòng dưới 3 triệu').expect(201);
    expect(search.body.rooms.map((room: { id: string }) => room.id)).toContain(id);
    const cid = search.body.conversationId;
    await send('Lưu #' + id, cid).expect(201);
    await api.get('/api/v1/favorites').set(auth('student')).expect(200, []);
    await send('Xác nhận', cid).expect(201);
    await send('Xác nhận', cid).expect(409);
    const saved = await api.get('/api/v1/favorites').set(auth('student')).expect(200);
    expect(saved.body[0].id).toBe(id);
    const history = '/api/v1/chat/conversations/' + cid + '/messages';
    await api.get(history).set(auth('otherStudent')).expect(404);
    const messages = await api.get(history).set(auth('student')).expect(200);
    expect(messages.body).toHaveLength(6);
    await send('Báo cáo #' + id + ': Sai giá mẫu', cid).expect(201);
    await api.get('/api/v1/reports/mine').set(auth('student')).expect(200, []);
    const attempts = await Promise.all([send('Xác nhận', cid), send('Xác nhận', cid)]);
    expect(attempts.map(r => r.status).sort()).toEqual([201, 409]);
    const reports = await api.get('/api/v1/reports/mine').set(auth('student')).expect(200);
    expect(reports.body).toHaveLength(1);
    await api.get('/api/v1/reports/mine').set(auth('otherStudent')).expect(200, []);
    await ctx.pool.query('DELETE FROM violation_reports WHERE reporter_id=$1', [ctx.users.student.id]);
    for (let i = 0; i < 8; i++) await send('Xác nhận', cid).expect(409);
    await send('Tìm phòng').expect(429);
  } finally {
    await ctx.close();
  }
});
