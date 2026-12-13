import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ApiError } from '../http/api-error';

@Injectable()
export class ViolationsService {
  constructor(private readonly prisma: PrismaService) {}

  setAccountLock(actorId: string, accountId: string, reason: string, locked: boolean) {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: { id: accountId, role: { not: 'admin' }, lockedAt: locked ? null : { not: null } },
        data: locked ? { lockedAt: new Date(), sessionVersion: { increment: 1 } } : { lockedAt: null },
      });
      if (!updated.count) {
        const account = await tx.user.findUnique({ where: { id: accountId }, select: { role: true } });
        if (!account) throw new ApiError(404, 'ACCOUNT_NOT_FOUND', 'Không tìm thấy tài khoản.');
        if (account.role === 'admin') throw new ApiError(403, 'FORBIDDEN', 'Không thể khóa tài khoản quản trị.');
        throw new ApiError(409, 'ACCOUNT_STATE_CONFLICT', 'Trạng thái tài khoản đã thay đổi.');
      }
      await tx.handlingLog.create({ data: {
        actorId, action: locked ? 'lock_account' : 'unlock_account', targetType: 'account', targetId: accountId, reason,
      } });
      return { id: accountId, status: locked ? 'locked' : 'active' };
    });
  }

  hideListing(actorId: string, listingId: bigint, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const update = await tx.listing.updateMany({ where: { id: listingId }, data: { hidden: true } });
      if (!update.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
      const id = listingId.toString();
      await tx.handlingLog.create({ data: { actorId, action: 'hide_listing', targetType: 'listing', targetId: id, reason } });
      return { id, hidden: true };
    });
  }
}
