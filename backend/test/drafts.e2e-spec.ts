import { kan12Fixture } from './kan12-fixture';

it('isolates encrypted drafts and consumes them once on submission', async () => {
  const ctx = await kan12Fixture();
  const { api, auth, areaId } = ctx;
  try {
    const root = '/api/v1/listings';
    const path = root + '/drafts';
    const sample = { title: 'Nháp mẫu', contact: 'sample@example.invalid' };
    await api.post(path).set(auth('student')).send(sample).expect(403);
    const { body } = await api.post(path).set(auth('owner')).send(sample).expect(201);
    await api.get(path).set(auth('otherOwner')).expect(200, []);
    await api.delete(path + '/' + body.id).set(auth('otherOwner')).expect(404);
    await api.patch(path + '/' + body.id).set(auth('owner')).send({ ...sample, sizeM2: 20 }).expect(200);
    const listing = { ...sample, draftId: body.id, areaId, description: 'Mẫu', sizeM2: 20, monthlyRentVnd: 2000000, address: 'Mẫu' };
    await api.post(root).set(auth('otherOwner')).send(listing).expect(404);
    await api.post(root).set(auth('owner')).send(listing).expect(201);
    await api.post(root).set(auth('owner')).send(listing).expect(404);
    await api.get(path).set(auth('owner')).expect(200, []);
  } finally { await ctx.close(); }
});
