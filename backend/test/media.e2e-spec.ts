import sharp from 'sharp';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { kan12Fixture } from './kan12-fixture';

it('checks role, decodes images and serves WebP', async () => {
  const ctx = await kan12Fixture();
  const dir = await mkdtemp(join(tmpdir(), 'roomie-media-'));
  process.env.MEDIA_DIR = dir;
  try {
    const path = '/api/v1/media/upload';
    const bytes = await sharp({ create: { width: 4, height: 4, channels: 3, background: 'red' } }).png().toBuffer();
    await ctx.api.post(path).set(ctx.auth('student')).attach('file', bytes, 'sample.png').expect(403);
    await ctx.api.post(path).set(ctx.auth('owner')).attach('file', Buffer.from('sample'), 'sample.png').expect(400);
    const ok = await ctx.api.post(path).set(ctx.auth('owner')).attach('file', bytes, 'sample.png').expect(201);
    await ctx.api.get(ok.body.url).expect('Content-Type', /image\/webp/).expect(200);
  } finally {
    await ctx.close();
    await rm(dir, { recursive: true });
  }
});
