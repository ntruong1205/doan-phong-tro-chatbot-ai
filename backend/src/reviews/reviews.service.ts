import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Prisma, type Review } from '../generated/prisma/client';
import { ApiError } from '../http/api-error';
import { requirePublicListing } from '../listings/public-listing';
import type { CreateReviewDto } from './reviews.dto';

const publicReview = (review: Review) => ({
  id: review.id.toString(), listingId: review.listingId.toString(), rating: review.rating,
  comment: review.comment, createdAt: review.createdAt,
});

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  list(listingId: bigint) {
    return this.prisma.$transaction(async (tx) => {
      await requirePublicListing(tx, listingId);
      const rows = await tx.review.findMany({
        where: { listingId, hiddenAt: null },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      });
      return {
        items: rows.map(publicReview), sampleSize: rows.length,
        averageRating: rows.length ? rows.reduce((sum, row) => sum + row.rating, 0) / rows.length : null,
      };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async create(studentId: string, listingId: bigint, input: CreateReviewDto) {
    try {
      const review = await this.prisma.$transaction(async (tx) => {
        await requirePublicListing(tx, listingId, true);
        return tx.review.create({ data: { studentId, listingId, rating: input.rating, comment: input.comment } });
      });
      return publicReview(review);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ApiError(409, 'REVIEW_ALREADY_EXISTS', 'Bạn đã đánh giá phòng này.');
      }
      throw error;
    }
  }

  async mine(studentId: string) {
    const rows = await this.prisma.review.findMany({ where: { studentId }, orderBy: { id: 'desc' } });
    return rows.map(row => ({ ...publicReview(row), hidden: !!row.hiddenAt }));
  }

  edit(studentId: string, listingId: bigint, input: CreateReviewDto) {
    return this.prisma.$transaction(async tx => {
      await requirePublicListing(tx, listingId, true);
      const [row] = await tx.review.updateManyAndReturn({
        where: { studentId, listingId, hiddenAt: null },
        data: { rating: input.rating, comment: input.comment },
      });
      if (!row) throw new ApiError(404, 'REVIEW_NOT_FOUND', 'Không có đánh giá có thể sửa.');
      return publicReview(row);
    });
  }

  hide(actorId: string, id: bigint, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const changed = await tx.review.updateMany({ where: { id, hiddenAt: null }, data: { hiddenAt: new Date() } });
      if (!changed.count) {
        if (!await tx.review.findUnique({ where: { id }, select: { id: true } })) {
          throw new ApiError(404, 'REVIEW_NOT_FOUND', 'Không tìm thấy đánh giá.');
        }
        throw new ApiError(409, 'REVIEW_ALREADY_HIDDEN', 'Đánh giá đã bị ẩn.');
      }
      const targetId = id.toString();
      await tx.handlingLog.create({ data: { actorId, action: 'hide_review', targetType: 'review', targetId, reason } });
      return { id: targetId, hidden: true };
    });
  }
}
