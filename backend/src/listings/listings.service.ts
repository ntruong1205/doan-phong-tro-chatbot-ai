import { Injectable } from '@nestjs/common';
import { ApiError } from '../http/api-error';
import { PrismaService } from '../database/prisma.service';
import { decryptContact, encryptContact } from './contact-crypto';
import { assertListingInput, ListingInput } from './listings.dto';
import { ListingStatus, Prisma } from '../generated/prisma/client';

type ListingSummary = Pick<Prisma.ListingGetPayload<object>, 'id' | 'ownerId' | 'hidden' | 'available'>;
type VersionSummary = Prisma.ListingVersionGetPayload<{ include: { area: true; images: true; amenities: { include: { amenity: true } } } }>;

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  private fail(error: unknown): never {
    if (error instanceof Error && error.message.startsWith('INVALID_')) {
      throw new ApiError(400, error.message, 'Dữ liệu tin đăng không hợp lệ.');
    }
    if (error instanceof Error && error.message === 'MISSING_REQUIRED_FIELDS') {
      throw new ApiError(400, 'MISSING_REQUIRED_FIELDS', 'Thiếu trường bắt buộc.');
    }
    if (error instanceof Error && error.message.includes('CONTACT_ENCRYPTION_KEY')) {
      throw new ApiError(503, 'CONTACT_ENCRYPTION_UNAVAILABLE', 'Chưa cấu hình an toàn dữ liệu liên hệ.');
    }
    throw error;
  }

  private async createVersion(tx: Prisma.TransactionClient, listingId: bigint, versionNo: number, data: Record<string, unknown>, status: ListingStatus) {
    const version = await tx.listingVersion.create({ data: {
      listingId, versionNo, areaId: BigInt(data.areaId as number), title: data.title as string,
      description: data.description as string, monthlyRentVnd: BigInt(data.monthlyRentVnd as number),
      sizeM2: new Prisma.Decimal(data.sizeM2 as number), address: data.address as string,
      latitude: data.latitude == null ? null : new Prisma.Decimal(data.latitude as number),
      longitude: data.longitude == null ? null : new Prisma.Decimal(data.longitude as number),
      contactEncrypted: data.contactEncrypted as string, status,
      submittedAt: status === ListingStatus.pending_review ? new Date() : null,
    } });
    const imageKeys = (data.imageKeys as string[] | undefined) ?? [];
    const amenityIds = (data.amenityIds as number[] | undefined) ?? [];
    if (imageKeys.length) await tx.listingImage.createMany({ data: imageKeys.map((objectKey, position) => ({ versionId: version.id, objectKey, position })) });
    if (amenityIds.length) await tx.listingAmenity.createMany({ data: amenityIds.map((amenityId) => ({ versionId: version.id, amenityId: BigInt(amenityId) })) });
    return version;
  }

  async create(ownerId: string, input: ListingInput) {
    try {
      assertListingInput(input, true);
      const encrypted = encryptContact(input.contact!);
      const result = await this.prisma.$transaction(async (tx) => {
        const listing = await tx.listing.create({ data: { ownerId } });
        const version = await this.createVersion(tx, listing.id, 1, { ...input, contactEncrypted: encrypted }, ListingStatus.pending_review);
        return { listing, version };
      });
      return { id: result.listing.id.toString(), version: result.version.versionNo, status: result.version.status };
    } catch (error) { this.fail(error); }
  }

  async update(ownerId: string, id: string, input: ListingInput) {
    try {
      assertListingInput(input);
      const listingId = BigInt(id);
      return await this.prisma.$transaction(async (tx) => {
        const owned = await tx.$queryRaw<Array<{ id: bigint }>>`SELECT id FROM listings WHERE id=${listingId} AND owner_id=${ownerId}::uuid FOR UPDATE`;
        if (!owned.length) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
        const listing = await tx.listing.findFirst({ where: { id: listingId, ownerId }, include: { versions: { orderBy: { versionNo: 'desc' }, take: 1, include: { images: { orderBy: { position: 'asc' } }, amenities: true } } } });
        if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
        const current = listing.versions[0];
        if (!current) throw new ApiError(409, 'LISTING_VERSION_MISSING', 'Tin đăng chưa có phiên bản.');
        const data: Record<string, unknown> = {
          areaId: input.areaId ?? Number(current.areaId), title: input.title ?? current.title,
          description: input.description ?? current.description, monthlyRentVnd: input.monthlyRentVnd ?? Number(current.monthlyRentVnd),
          sizeM2: input.sizeM2 ?? Number(current.sizeM2), address: input.address ?? current.address,
          latitude: input.latitude === undefined ? (current.latitude === null ? null : Number(current.latitude)) : input.latitude,
          longitude: input.longitude === undefined ? (current.longitude === null ? null : Number(current.longitude)) : input.longitude,
          contactEncrypted: input.contact === undefined ? current.contactEncrypted : encryptContact(input.contact),
          imageKeys: input.imageKeys ?? current.images.map((image) => image.objectKey),
          amenityIds: input.amenityIds ?? current.amenities.map((amenity) => Number(amenity.amenityId)),
        };
        const needsReview = current.status === ListingStatus.approved &&
          (input.monthlyRentVnd !== undefined || input.address !== undefined || input.imageKeys !== undefined || input.contact !== undefined);
        if (needsReview) {
          const version = await this.createVersion(tx, listing.id, current.versionNo + 1, data, ListingStatus.pending_review);
          return { id: id, version: version.versionNo, status: version.status, public: false };
        }
        await tx.listingVersion.update({ where: { id: current.id }, data: {
          areaId: BigInt(data.areaId as number), title: data.title as string, description: data.description as string,
          monthlyRentVnd: BigInt(data.monthlyRentVnd as number), sizeM2: new Prisma.Decimal(data.sizeM2 as number),
          address: data.address as string, latitude: data.latitude == null ? null : new Prisma.Decimal(data.latitude as number),
          longitude: data.longitude == null ? null : new Prisma.Decimal(data.longitude as number), contactEncrypted: data.contactEncrypted as string,
        } });
        if (input.imageKeys !== undefined) {
          await tx.listingImage.deleteMany({ where: { versionId: current.id } });
          if (input.imageKeys.length) await tx.listingImage.createMany({ data: input.imageKeys.map((objectKey, position) => ({ versionId: current.id, objectKey, position })) });
        }
        if (input.amenityIds !== undefined) {
          await tx.listingAmenity.deleteMany({ where: { versionId: current.id } });
          if (input.amenityIds.length) await tx.listingAmenity.createMany({ data: input.amenityIds.map((amenityId) => ({ versionId: current.id, amenityId: BigInt(amenityId) })) });
        }
        return { id, version: current.versionNo, status: current.status, public: current.status === ListingStatus.approved && !listing.hidden && listing.available };
      });
    } catch (error) { this.fail(error); }
  }

  async availability(ownerId: string, id: string, available: boolean) {
    const result = await this.prisma.listing.updateMany({ where: { id: BigInt(id), ownerId }, data: { available } });
    if (!result.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return { id, available };
  }

  async hide(ownerId: string, id: string) {
    const result = await this.prisma.listing.updateMany({ where: { id: BigInt(id), ownerId }, data: { hidden: true } });
    if (!result.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return { id, hidden: true };
  }

  async publicList(query: { areaId?: string; minRent?: string; maxRent?: string; amenityIds?: string }) {
    const parse = (value?: string) => value && /^\d+$/.test(value) && BigInt(value) > 0n ? BigInt(value) : null;
    if ((query.areaId && !parse(query.areaId)) || (query.minRent && !parse(query.minRent)) || (query.maxRent && !parse(query.maxRent))) {
      throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc không hợp lệ.');
    }
    const amenities = query.amenityIds ? query.amenityIds.split(',').map(parse) : [];
    if (amenities.some((id) => id === null)) throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc tiện ích không hợp lệ.');
    const rows = await this.prisma.$queryRaw<Array<{ listing_id: bigint }>>`SELECT listing_id FROM search_rooms(${parse(query.areaId)}, ${parse(query.minRent)}, ${parse(query.maxRent)}, ${amenities as bigint[]})`;
    return Promise.all(rows.map(({ listing_id }) => this.publicDetail(listing_id.toString())));
  }

  async publicDetail(id: string) {
    const listing = await this.prisma.listing.findUnique({ where: { id: BigInt(id) } });
    if (!listing || listing.hidden || !listing.available) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    const latest = await this.prisma.listingVersion.findFirst({ where: { listingId: listing.id }, orderBy: { versionNo: 'desc' } });
    if (!latest || latest.status !== ListingStatus.approved) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    const version = await this.prisma.listingVersion.findUnique({ where: { id: latest.id }, include: { area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } } });
    if (!version) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return this.serialize(listing, version, false);
  }

  async mine(ownerId: string, id: string) {
    const listing = await this.prisma.listing.findFirst({ where: { id: BigInt(id), ownerId }, include: { versions: { orderBy: { versionNo: 'desc' }, take: 1, include: { area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } } } } });
    if (!listing?.versions[0]) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return this.serialize(listing, listing.versions[0], true);
  }

  async pending() {
    return this.prisma.listingVersion.findMany({ where: { status: ListingStatus.pending_review }, orderBy: { submittedAt: 'asc' }, include: { listing: true, area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } } }).then((rows) => rows.map((version) => this.serialize(version.listing, version, false)));
  }

  async moderate(adminId: string, id: string, decision: 'approved' | 'rejected', reason?: string) {
    if (decision === 'rejected' && !reason?.trim()) throw new ApiError(400, 'REJECTION_REASON_REQUIRED', 'Cần nhập lý do từ chối.');
    const versionId = BigInt(id);
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ id: bigint; latitude: Prisma.Decimal | null }>>`SELECT id, latitude FROM listing_versions WHERE id=${versionId} AND status='pending_review' FOR UPDATE`;
      if (!rows.length) throw new ApiError(409, 'VERSION_NOT_PENDING', 'Phiên bản không còn chờ duyệt.');
      if (decision === 'approved' && rows[0].latitude === null) {
        throw new ApiError(400, 'LOCATION_REQUIRED', 'Tin cần có vị trí trước khi được duyệt.');
      }
      await tx.listingVersion.update({ where: { id: versionId }, data: { status: decision } });
      await tx.moderationLog.create({ data: { versionId, moderatorId: adminId, decision, reason: decision === 'rejected' ? reason!.trim() : null } });
      return { versionId: id, status: decision };
    });
  }

  private serialize(listing: ListingSummary, version: VersionSummary, includeContact: boolean) {
    return {
      id: listing.id.toString(), ownerId: includeContact ? listing.ownerId : undefined,
      version: version.versionNo, status: version.status, hidden: listing.hidden,
      available: listing.available, title: version.title, description: version.description,
      area: { id: version.area.id.toString(), code: version.area.code, name: version.area.name },
      monthlyRentVnd: version.monthlyRentVnd.toString(), sizeM2: version.sizeM2.toString(), address: version.address,
      latitude: version.latitude?.toString() ?? null, longitude: version.longitude?.toString() ?? null,
      images: version.images.map((image) => image.objectKey),
      amenities: version.amenities.map((item) => ({ id: item.amenity.id.toString(), code: item.amenity.code, name: item.amenity.name })),
      contact: includeContact ? decryptContact(version.contactEncrypted) : undefined,
    };
  }
}
