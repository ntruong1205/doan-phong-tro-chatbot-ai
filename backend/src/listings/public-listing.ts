import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http/api-error';

export async function requirePublicListing(tx: Prisma.TransactionClient, id: bigint, forWrite = false) {
  if (forWrite) {
    await tx.$queryRaw`SELECT l.id FROM listings l JOIN nguoi_dung u ON u.ma_nguoidung=l.owner_id
      WHERE l.id=${id} FOR SHARE OF l, u`;
  }
  const [visible] = await tx.$queryRaw<Array<{ listing_id: bigint }>>`
    SELECT listing_id FROM search_rooms() WHERE listing_id=${id}`;
  if (!visible) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin công khai.');
}
