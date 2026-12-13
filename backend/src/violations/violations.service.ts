import { imageUrl } from '../listings/media.controller';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ApiError } from '../http/api-error';
import { Prisma, type ViolationReport } from '../generated/prisma/client';
import { requirePublicListing } from '../listings/public-listing';
import type { ChangeReportStatusDto, CreateReportDto, PageDto, ReportQueryDto } from './violations.dto';

const orderBy = [{ createdAt: 'desc' }, { id: 'desc' }] satisfies Prisma.ViolationReportOrderByWithRelationInput[];
const latestTitle = { orderBy: { versionNo: 'desc' as const }, take: 1, select: { title: true } };
const reportDetails = {
  listing: { select: { versions: latestTitle } },
  review: { select: { listing: { select: { versions: latestTitle } } } },
} satisfies Prisma.ViolationReportInclude;

function pagination({ page, pageSize }: PageDto) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}

function serializeReport(report: ViolationReport, title?: string) {
  return {
    id: report.id.toString(), targetType: report.reviewId ? 'review' : 'listing',
    targetId: (report.reviewId ?? report.listingId)!.toString(), targetTitle: title ?? '',
    description: report.description ?? undefined, reason: report.reason, status: report.status, createdAt: report.createdAt, updatedAt: report.updatedAt,
  };
}

@Injectable()
export class ViolationsService {
  constructor(private readonly prisma: PrismaService) {}

  async mine(reporterId: string) {
    const rows = await this.prisma.violationReport.findMany({ where: { reporterId }, orderBy });
    return rows.map(row => ({ ...serializeReport(row), status: row.status === 'in_progress' ? 'processing' : row.status }));
  }

  createReport(reporterId: string, targetType: CreateReportDto['targetType'], targetId: bigint, reason: string, description?: string) {
    return this.prisma.$transaction(async (tx) => {
      let listingId = targetId;
      if (targetType === 'review') {
        const review = await tx.review.findUnique({ where: { id: targetId }, select: { listingId: true } });
        if (!review) throw new ApiError(404, 'REVIEW_NOT_FOUND', 'Không tìm thấy đánh giá công khai.');
        listingId = review.listingId;
      }
      await requirePublicListing(tx, listingId, true);
      if (targetType === 'review') {
        const rows = await tx.$queryRaw<Array<{ id: bigint }>>`
          SELECT id FROM reviews WHERE id=${targetId} AND hidden_at IS NULL FOR SHARE`;
        if (!rows.length) throw new ApiError(404, 'REVIEW_NOT_FOUND', 'Không tìm thấy đánh giá công khai.');
      }
      const report = await tx.violationReport.create({
        data: { reporterId, reason, description, ...(targetType === 'review' ? { reviewId: targetId } : { listingId }) },
        include: reportDetails,
      });
      return serializeReport(report, (report.listing ?? report.review?.listing)?.versions[0]?.title);
    });
  }

  changeReportStatus(actorId: string, id: bigint, status: ChangeReportStatusDto['status'], reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const changed = await tx.violationReport.updateMany({
        where: { id, status: status === 'in_progress' ? 'new' : { in: ['new', 'in_progress'] } },
        data: { status, updatedAt: new Date() },
      });
      if (!changed.count) {
        if (!await tx.violationReport.findUnique({ where: { id }, select: { id: true } })) {
          throw new ApiError(404, 'REPORT_NOT_FOUND', 'Không tìm thấy báo cáo.');
        }
        throw new ApiError(409, 'REPORT_STATE_CONFLICT', 'Không thể chuyển sang trạng thái yêu cầu.');
      }
      await tx.handlingLog.create({ data: {
        actorId, action: 'change_report_status', targetType: 'report', targetId: id.toString(), reason,
      } });
      const report = await tx.violationReport.findUniqueOrThrow({ where: { id }, include: reportDetails });
      return serializeReport(report, (report.listing ?? report.review?.listing)?.versions[0]?.title);
    });
  }

  async listReports(query: ReportQueryDto) {
    const where = { status: query.status };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.violationReport.findMany({ where, ...pagination(query), orderBy, include: reportDetails }),
      this.prisma.violationReport.count({ where }),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    return { page: query.page, pageSize: query.pageSize, total,
      items: rows.map((report) => serializeReport(report, (report.listing ?? report.review?.listing)?.versions[0]?.title)),
    };
  }

  async listHandlingLog(query: PageDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.handlingLog.findMany({ ...pagination(query), orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }] }),
      this.prisma.handlingLog.count(),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    return { page: query.page, pageSize: query.pageSize, total, items: rows.map((row) => ({ ...row, id: row.id.toString() })) };
  }

  async listAccounts(query: PageDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        ...pagination(query), orderBy, select: { id: true, email: true, role: true, lockedAt: true, createdAt: true },
      }),
      this.prisma.user.count(),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    return { page: query.page, pageSize: query.pageSize, total,
      items: rows.map(({ lockedAt, ...row }) => ({ ...row, status: lockedAt ? 'locked' : 'active' })),
    };
  }

  async listListings(query: PageDto) {
    const withVersion = { versions: { some: {} } };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({ where: withVersion, ...pagination(query), orderBy, include: {
        owner: { select: { lockedAt: true } },
        versions: { orderBy: { versionNo: 'desc' }, take: 1, include: { area: true, images: { orderBy: { position: 'asc' } } } },
      } }),
      this.prisma.listing.count({ where: withVersion }),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    return { page: query.page, pageSize: query.pageSize, total, items: rows.map((row) => {
      const version = row.versions[0];
      return {
        id: row.id.toString(), ownerId: row.ownerId, title: version.title, status: version.status,
        hidden: row.hidden, available: row.available, version: version.versionNo, description: version.description,
        public: !row.hidden && row.available && version.status === 'approved' && row.owner.lockedAt === null,
        area: { id: version.area.id.toString(), code: version.area.code, name: version.area.name },
        monthlyRentVnd: version.monthlyRentVnd.toString(), sizeM2: version.sizeM2.toString(), address: version.address,
        latitude: version.latitude?.toString() ?? null, longitude: version.longitude?.toString() ?? null,
        images: version.images.map((image) => imageUrl(image.objectKey)),
      };
    }) };
  }

  async listReviews(query: PageDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({ ...pagination(query), orderBy, include: { listing: { select: { versions: latestTitle } } } }),
      this.prisma.review.count(),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    return { page: query.page, pageSize: query.pageSize, total, items: rows.map((row) => ({
      id: row.id.toString(), listingId: row.listingId.toString(), listingTitle: row.listing.versions[0]?.title ?? '',
      authorId: row.studentId, rating: row.rating, comment: row.comment, hidden: row.hiddenAt !== null, createdAt: row.createdAt,
    })) };
  }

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
      const update = await tx.listing.updateMany({ where: { id: listingId }, data: { hidden: true, adminHidden: true } });
      if (!update.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
      const id = listingId.toString();
      await tx.handlingLog.create({ data: { actorId, action: 'hide_listing', targetType: 'listing', targetId: id, reason } });
      return { id, hidden: true };
    });
  }
}
