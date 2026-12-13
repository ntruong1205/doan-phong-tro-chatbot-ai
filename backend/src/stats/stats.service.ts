import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http/api-error';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(from: Date, to: Date) {
    if (!(from < to)) throw new ApiError(400, 'INVALID_STATS_PERIOD', 'Mốc bắt đầu phải trước mốc kết thúc.');
    const [listingCounts, [roomPrices], [interactions], reports, [reviewTime], priceDistribution, totalAccounts, chatCount, contactViews, activity] = await this.prisma.$transaction([
      this.prisma.$queryRaw<Array<{ areaId: string; areaName: string; status: string; count: number }>>`
        SELECT a.id::text AS "areaId", a.name AS "areaName",
          CASE WHEN l.is_hidden THEN 'hidden' ELSE v.version_status::text END AS status, count(*)::int AS count
        FROM listings l JOIN LATERAL (
          SELECT area_id, status AS version_status FROM listing_versions WHERE listing_id=l.id ORDER BY version_no DESC LIMIT 1
        ) v ON true
        JOIN areas a ON a.id=v.area_id
        WHERE l.created_at >= ${from} AND l.created_at < ${to}
        GROUP BY a.id, a.name, status ORDER BY a.name, a.id, status`,
      this.prisma.$queryRaw<Array<{ sampleSize: number; averageVnd: number | null }>>`
        SELECT count(*)::int AS "sampleSize", avg(r.monthly_rent_vnd)::double precision AS "averageVnd"
        FROM search_rooms() r JOIN listings l ON l.id = r.listing_id
        WHERE l.created_at >= ${from} AND l.created_at < ${to}`,
      this.prisma.$queryRaw<Array<{ saveCount: number; contactCount: number }>>`
        SELECT (SELECT count(*)::int FROM favorite_events WHERE occurred_at >= ${from} AND occurred_at < ${to}) AS "saveCount",
          (SELECT count(*)::int FROM contact_requests WHERE created_at >= ${from} AND created_at < ${to}) AS "contactCount"`,
      this.prisma.$queryRaw<Array<{ status: string; count: number }>>`
        SELECT status, count(*)::int AS count FROM violation_reports
        WHERE created_at >= ${from} AND created_at < ${to}
        GROUP BY status`,
      this.prisma.$queryRaw<Array<{ sampleSize: number; averageSeconds: number | null }>>`
        SELECT count(*)::int AS "sampleSize",
          avg(extract(epoch FROM (m.decided_at - v.submitted_at)))::double precision AS "averageSeconds"
        FROM moderation_logs m JOIN listing_versions v ON v.id=m.version_id
        WHERE m.decided_at >= ${from} AND m.decided_at < ${to}
          AND v.submitted_at IS NOT NULL AND v.submitted_at <= m.decided_at`,
      this.prisma.$queryRaw<Array<{ band: string; count: number }>>`
        SELECT CASE WHEN r.monthly_rent_vnd < 2500000 THEN 'under2500000'
          WHEN r.monthly_rent_vnd <= 4000000 THEN '2500000to4000000' ELSE 'over4000000' END AS band,
          count(*)::int AS count FROM search_rooms() r JOIN listings l ON l.id=r.listing_id
        WHERE l.created_at >= ${from} AND l.created_at < ${to} GROUP BY 1 ORDER BY 1`,
      this.prisma.user.count({ where: { createdAt: { gte: from, lt: to } } }),
      this.prisma.chatMessage.count({ where: { role: 'student', createdAt: { gte: from, lt: to } } }),
      this.prisma.contactLog.count({ where: { viewedAt: { gte: from, lt: to } } }),
      this.prisma.$queryRaw<Array<{ day: string; listings: number; approved: number }>>`
        SELECT to_char(event_at AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD') AS day,
          count(*) FILTER (WHERE kind='new')::int AS listings,
          count(*) FILTER (WHERE kind='approved')::int AS approved
        FROM (
          SELECT created_at AS event_at, 'new' AS kind FROM listings
            WHERE created_at >= ${from} AND created_at < ${to}
          UNION ALL
          SELECT decided_at, 'approved' FROM moderation_logs
            WHERE decision='approved' AND decided_at >= ${from} AND decided_at < ${to}
        ) events GROUP BY 1 ORDER BY 1`,
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    const reportCounts = ['new', 'in_progress', 'resolved'].map((status) => ({
      status, count: reports.find((row) => row.status === status)?.count ?? 0,
    }));
    return {
      period: { from, to }, priceDistribution, totalAccounts, listingCounts, roomPrices, interactions, reportCounts, reviewTime,
      activity, contactViews, chatUsage: { status: 'available' as const, count: chatCount },
    };
  }
}
