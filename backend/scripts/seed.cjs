// Dữ liệu mẫu cục bộ. Không thay đổi tài khoản hay danh mục đã có.
require('dotenv').config({ quiet: true });
const { PrismaService } = require('../dist/database/prisma.service');
const { createAdmin } = require('../dist/cli/create-admin');
const { randomBytes } = require('node:crypto');
const { writeFile } = require('node:fs/promises');
const db = new PrismaService();

async function seed() {
  const url = new URL(process.env.DATABASE_URL);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || process.env.NODE_ENV === 'production') {
    throw new Error('Chỉ cho phép seed máy phát triển.');
  }
  const catalog = pairs => pairs.map(([code, name]) => ({ code, name }));
  await db.$transaction([
    db.area.createMany({ skipDuplicates: true, data: catalog([
      ['HN-HBT', 'Hai Bà Trưng'], ['HN-CG', 'Cầu Giấy'], ['HN-DD', 'Đống Đa'],
      ['HCM-TD', 'Thủ Đức'], ['HCM-BT', 'Bình Thạnh'],
    ]) }),
    db.amenity.createMany({ skipDuplicates: true, data: catalog([
      ['wifi', 'Wi-Fi'], ['ac', 'Điều hòa'], ['parking', 'Chỗ để xe'],
      ['washer', 'Máy giặt'], ['kitchen', 'Bếp'],
    ]) }),
  ]);
  const email = 'admin-demo@example.invalid';
  const existing = await db.user.findUnique({ where: { email } });
  if (existing && existing.role !== 'admin') throw new Error('Email mẫu đã được sử dụng.');
  if (!existing) {
    const password = randomBytes(32).toString('base64url');
    await writeFile('.env.admin', 'ADMIN_EMAIL=' + email + '\nADMIN_PASSWORD=' + password + '\n',
      { mode: 0o600, flag: 'wx' });
    await createAdmin({ email, password });
  }
  console.log('Đã kiểm tra danh mục và admin mẫu.');
}
seed().catch(() => {
  console.error('Seed chưa hoàn tất. Kiểm tra CSDL cục bộ, tài khoản mẫu và .env.admin.');
  process.exitCode = 1;
}).finally(() => db.$disconnect());
