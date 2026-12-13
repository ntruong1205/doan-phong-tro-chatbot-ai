import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ApiError } from '../http/api-error';
import { decryptContact, encryptContact } from '../listings/contact-crypto';
import { ListingsService } from '../listings/listings.service';
import { requirePublicListing } from '../listings/public-listing';
import { parseResourceId } from '../violations/violations.dto';
import { classify, extract, fold } from './intent';

interface Intent {
  type: 'favorite' | 'report';
  listingId: string;
  reason?: string;
}

@Injectable()
export class ChatService {
  private readonly rates = new Map<string, { until: number; count: number }>();
  constructor(private readonly db: PrismaService, private readonly listings: ListingsService) {}

  conversations(studentId: string) {
    return this.db.chatConversation.findMany({
      where: { studentId }, select: { id: true, updatedAt: true }, orderBy: { updatedAt: 'desc' },
    });
  }

  private async owned(studentId: string, id: string) {
    const row = await this.db.chatConversation.findFirst({ where: { id, studentId } });
    if (!row) throw new ApiError(404, 'CHAT_NOT_FOUND', 'Không tìm thấy hội thoại.');
    return row;
  }

  async history(studentId: string, conversationId: string) {
    await this.owned(studentId, conversationId);
    const rows = await this.db.chatMessage.findMany({ where: { conversationId }, orderBy: { id: 'asc' } });
    return rows.map(row => ({
      id: String(row.id), role: row.role, createdAt: row.createdAt, ...JSON.parse(decryptContact(row.ciphertext)),
    }));
  }

  private limit(studentId: string) {
    const now = Date.now();
    for (const [key, rate] of this.rates) if (rate.until <= now) this.rates.delete(key);
    const rate = this.rates.get(studentId) ?? { count: 0, until: now + 60000 };
    this.rates.set(studentId, rate);
    if (++rate.count > 15) throw new ApiError(429, 'CHAT_RATE_LIMIT', 'Hãy thử lại sau một phút.');
  }

  async send(studentId: string, message: string, id?: string) {
    this.limit(studentId);
    if (id) await this.owned(studentId, id);
    const text = fold(message);
    const action = /^(luu|bao cao)\s+(?:phong\s+|tin\s+)?#?(\d+)\s*(?::|$)/.exec(text);
    const confirm = text === 'xac nhan';
    let reply: string;
    let actionIntent: Intent | undefined;
    let rooms: Awaited<ReturnType<ListingsService['publicList']>> = [];
    let searchFilters: Record<string, string> = {};
    if (confirm) {
      if (!id) throw new ApiError(400, 'CHAT_CONFIRMATION_REQUIRED', 'Cần hội thoại có yêu cầu trước đó.');
      reply = '';
    } else if (action) {
      const listingId = String(parseResourceId(action[2]));
      const room = await this.listings.publicDetail(listingId);
      const type = action[1] === 'luu' ? 'favorite' : 'report';
      const reason = message.includes(':') ? message.slice(message.indexOf(':') + 1).trim() : '';
      if (type === 'report' && !reason) throw new ApiError(400, 'REASON_REQUIRED', 'Nhập báo cáo #mã: lý do.');
      actionIntent = { type, listingId, reason: type === 'report' ? reason : undefined };
      rooms = [room];
      reply = 'Nhắn “xác nhận” trong 5 phút để ' + (type === 'favorite' ? 'lưu' : 'báo cáo') + ' phòng #' + listingId + '.';
    } else {
      const [areas, amenities, inferred] = await Promise.all([
        this.listings.catalog('area'), this.listings.catalog('amenity'), classify(text),
      ]);
      searchFilters = { ...inferred, ...extract(text, areas, amenities), pageSize: '5' };
      rooms = await this.listings.publicList(searchFilters);
      reply = rooms.length ? 'Có ' + rooms.length + ' gợi ý theo bộ lọc đã nhận diện.'
        : 'Chưa có phòng phù hợp. Bạn có muốn đổi khu vực hoặc ngân sách?';
    }
    return this.db.$transaction(async tx => {
      const conversation = id
        ? await tx.chatConversation.update({ where: { id, studentId }, data: { updatedAt: new Date() } })
        : await tx.chatConversation.create({ data: { studentId } });
      const conversationId = conversation.id;
      // Updating the conversation locks this turn until the confirmation and messages commit together.
      if (confirm) {
        const last = await tx.chatMessage.findFirst({ where: { conversationId }, orderBy: { id: 'desc' } });
        const intent: Intent | undefined = last?.role === 'assistant'
          ? JSON.parse(decryptContact(last.ciphertext)).actionIntent : undefined;
        if (!last || !intent || Date.now() - last.createdAt.getTime() > 300000) {
          throw new ApiError(409, 'NO_PENDING_ACTION', 'Không có yêu cầu đang chờ xác nhận.');
        }
        const listingId = parseResourceId(intent.listingId);
        await requirePublicListing(tx, listingId, true);
        if (intent.type === 'favorite') {
          await tx.favorite.createMany({ data: [{ studentId, listingId }], skipDuplicates: true });
          reply = 'Đã lưu phòng #' + listingId + '.';
        } else {
          await tx.violationReport.create({ data: { reporterId: studentId, listingId, reason: intent.reason! } });
          reply = 'Đã gửi báo cáo phòng #' + listingId + '.';
        }
      }
      await tx.chatMessage.create({ data: {
        conversationId, role: 'student', ciphertext: encryptContact(JSON.stringify({ message })),
      } });
      await tx.chatMessage.create({ data: {
        conversationId, role: 'assistant', ciphertext: encryptContact(JSON.stringify({
          message: reply, actionIntent, searchFilters, listingIds: rooms.map(r => r.id),
        })),
      } });
      return { conversationId, reply, rooms, searchFilters, actionIntent };
    });
  }
}
