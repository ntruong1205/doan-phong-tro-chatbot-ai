import { imageUrl } from './media.controller';
import { Injectable } from '@nestjs/common';
import { ApiError } from '../http/api-error';
import { PrismaService } from '../database/prisma.service';
import { decryptContact, encryptContact } from './contact-crypto';
import { assertListingInput, ListingInput, roomTypes } from './listings.dto';
import { ListingStatus, Prisma } from '../generated/prisma/client';

type ListingSummary = Pick<Prisma.ListingGetPayload<object>, 'id' | 'ownerId' | 'hidden' | 'available'>;
type VersionSummary = Prisma.ListingVersionGetPayload<{ include: { area: true; images: true; amenities: { include: { amenity: true } } } }>;

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  private fail(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2003', 'P2004', 'P2020'].includes(error.code)) {
      throw new ApiError(400, 'INVALID_LISTING', 'Kiểm tra khu vực, tiện ích và thông tin tin đăng.');
    }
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
      listingId, versionNo, roomType: data.roomType as string | undefined, areaId: BigInt(data.areaId as number), title: data.title as string,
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

  async drafts(ownerId: string) {
    const rows = await this.prisma.listingDraft.findMany({ where: { ownerId }, orderBy: { updatedAt: 'desc' } });
    return rows.map(row => ({ id: String(row.id), updatedAt: row.updatedAt, input: JSON.parse(decryptContact(row.ciphertext)) }));
  }

  async saveDraft(ownerId: string, input: ListingInput, id?: string) {
    try {
      assertListingInput(input);
      const ciphertext = encryptContact(JSON.stringify(input));
      if (!id) {
        const row = await this.prisma.listingDraft.create({ data: { ownerId, ciphertext } });
        return { id: String(row.id) };
      }
      const result = await this.prisma.listingDraft.updateMany({ where: { id: BigInt(id), ownerId }, data: { ciphertext } });
      if (!result.count) throw new ApiError(404, 'DRAFT_NOT_FOUND', 'Không tìm thấy bản nháp.');
      return { id };
    } catch (error) { this.fail(error); }
  }

  async deleteDraft(ownerId: string, id: string, tx: Prisma.TransactionClient = this.prisma) {
    const result = await tx.listingDraft.deleteMany({ where: { id: BigInt(id), ownerId } });
    if (!result.count) throw new ApiError(404, 'DRAFT_NOT_FOUND', 'Không tìm thấy bản nháp.');
    return { id };
  }

  async create(ownerId: string, input: ListingInput, draftId?: string) {
    try {
      assertListingInput(input, true);
      const encrypted = encryptContact(input.contact!);
      const result = await this.prisma.$transaction(async (tx) => {
        if (draftId) await this.deleteDraft(ownerId, draftId, tx);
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
        // Serialize edits with moderation before reading the current version state.
        await tx.$queryRaw`SELECT id FROM listing_versions WHERE listing_id=${listingId} ORDER BY version_no DESC LIMIT 1 FOR UPDATE`;
        const listing = await tx.listing.findFirst({ where: { id: listingId, ownerId }, include: { versions: { orderBy: { versionNo: 'desc' }, take: 1, include: { images: { orderBy: { position: 'asc' } }, amenities: true } } } });
        if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
        const current = listing.versions[0];
        if (!current) throw new ApiError(409, 'LISTING_VERSION_MISSING', 'Tin đăng chưa có phiên bản.');
        const data: Record<string, unknown> = {
          roomType: input.roomType ?? current.roomType, areaId: input.areaId ?? Number(current.areaId), title: input.title ?? current.title,
          description: input.description ?? current.description, monthlyRentVnd: input.monthlyRentVnd ?? Number(current.monthlyRentVnd),
          sizeM2: input.sizeM2 ?? Number(current.sizeM2), address: input.address ?? current.address,
          latitude: input.latitude === undefined ? (current.latitude === null ? null : Number(current.latitude)) : input.latitude,
          longitude: input.longitude === undefined ? (current.longitude === null ? null : Number(current.longitude)) : input.longitude,
          contactEncrypted: input.contact === undefined ? current.contactEncrypted : encryptContact(input.contact),
          imageKeys: input.imageKeys ?? current.images.map((image) => image.objectKey),
          amenityIds: input.amenityIds ?? current.amenities.map((amenity) => Number(amenity.amenityId)),
        };
        if ((data.latitude === null) !== (data.longitude === null)) throw new Error('INVALID_COORDINATES');
        const needsReview = current.status === ListingStatus.rejected || current.status === ListingStatus.approved &&
          (input.monthlyRentVnd !== undefined || input.address !== undefined || input.imageKeys !== undefined || input.contact !== undefined || data.latitude === null);
        if (needsReview) {
          const version = await this.createVersion(tx, listing.id, current.versionNo + 1, data, ListingStatus.pending_review);
          return { id: id, version: version.versionNo, status: version.status, public: false };
        }
        await tx.listingVersion.update({ where: { id: current.id }, data: {
          roomType: input.roomType, areaId: BigInt(data.areaId as number), title: data.title as string, description: data.description as string,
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

  async reopen(ownerId: string, id: string) {
    const result = await this.prisma.listing.updateMany({
      where: { id: BigInt(id), ownerId, adminHidden: false }, data: { hidden: false },
    });
    if (!result.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không có tin có thể mở lại.');
    return { id, hidden: false };
  }

  async hide(ownerId: string, id: string) {
    const result = await this.prisma.listing.updateMany({ where: { id: BigInt(id), ownerId }, data: { hidden: true } });
    if (!result.count) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return { id, hidden: true };
  }

  async catalog(kind: 'area' | 'amenity') {
    const orderBy = { name: 'asc' as const };
    const rows = kind === 'area' ? await this.prisma.area.findMany({ orderBy }) : await this.prisma.amenity.findMany({ orderBy });
    return rows.map(row => ({ ...row, id: String(row.id) }));
  }

  async publicList(query: Record<string, string | string[] | undefined>) {
    const one = (value?: string | string[]) => {
      if (Array.isArray(value)) {
        if (value.length !== 1) throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc không hợp lệ.');
        return value[0];
      }
      return value;
    };
    const parse = (value: string | undefined, allowZero = false) => {
      if (value === undefined) return null;
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || (!allowZero && BigInt(value) <= 0n)) {
        throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc không hợp lệ.');
      }
      return BigInt(value);
    };
    const alias = (legacy?: string | string[], current?: string | string[]) => {
      const oldValue = one(legacy);
      const newValue = one(current);
      if (oldValue !== undefined && newValue !== undefined) throw new ApiError(400, 'INVALID_FILTER', 'Không dùng đồng thời minRent/minPrice hoặc maxRent/maxPrice.');
      return newValue ?? oldValue;
    };
    const areaId = parse(one(query.areaId));
    const minPrice = parse(alias(query.minRent, query.minPrice), true);
    const maxPrice = parse(alias(query.maxRent, query.maxPrice), true);
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) throw new ApiError(400, 'INVALID_FILTER', 'Khoảng giá không hợp lệ.');
    const rawAmenities = query.amenityIds === undefined ? [] : Array.isArray(query.amenityIds) ? query.amenityIds : [query.amenityIds];
    const amenities = [...new Set(rawAmenities.flatMap((item) => item.split(',')))].map((id) => parse(id));
    if (amenities.some((id) => id === null)) throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc tiện ích không hợp lệ.');
    const invalid = (): never => { throw new ApiError(400, 'INVALID_FILTER', 'Bộ lọc không hợp lệ.'); };
    const q = one(query.q)?.trim() ?? '';
    const type = one(query.roomType);
    const sort = one(query.sort) ?? 'price_asc';
    const page = Number(parse(one(query.page)) ?? 1);
    const limit = Number(parse(one(query.pageSize)) ?? 25);
    if (page > 100000 || limit > 100 || q.length > 150 || (type !== undefined && !roomTypes.includes(type))) invalid();
    const order = sort === 'newest' ? Prisma.sql`r.listing_id DESC`
      : sort === 'price_desc' ? Prisma.sql`r.monthly_rent_vnd DESC, r.listing_id`
      : sort === 'price_asc' ? Prisma.sql`r.monthly_rent_vnd, r.listing_id` : invalid();
    const numeric = (value: string) => /^-?\d+(\.\d+)?$/.test(value) && Number.isFinite(+value) ? +value : invalid();
    const min = numeric(one(query.minSize) ?? '0');
    const max = numeric(one(query.maxSize) ?? '100000000');
    if (min < 0 || max < min) invalid();
    const bounds = one(query.bounds)?.split(',').map(numeric);
    let map = Prisma.empty;
    if (bounds) {
      const [west, south, east, north] = bounds;
      if (bounds.length !== 4 || west < -180 || east > 180 || south < -90 || north > 90 || west > east || south > north) invalid();
      map = Prisma.sql`AND r.longitude BETWEEN ${west} AND ${east} AND r.latitude BETWEEN ${south} AND ${north}`;
    }
    const rows = await this.prisma.$queryRaw<Array<{ listing_id: bigint }>>`
      SELECT r.listing_id FROM search_rooms(${areaId}, ${minPrice}, ${maxPrice}, ${amenities as bigint[]}) r
      JOIN listing_versions v ON v.id=r.version_id JOIN areas a ON a.id=v.area_id
      WHERE r.size_m2 BETWEEN ${min} AND ${max}
        AND strpos(lower(concat_ws(' ', v.title,v.description,v.address,a.name)),lower(${q}::text)) > 0
        ${type ? Prisma.sql`AND v.room_type=${type}` : Prisma.empty} ${map}
      ORDER BY ${order} LIMIT ${limit} OFFSET ${(page - 1) * limit}`;
    const results = await Promise.all(rows.map(async ({ listing_id }) => {
      try {
        return await this.publicDetail(listing_id.toString());
      } catch (error) {
        if (!(error instanceof ApiError) || error.code !== 'LISTING_NOT_FOUND') throw error;
        return null;
      }
    }));
    return results.filter((listing) => listing !== null);
  }

  async updateLocation(ownerId: string, id: string, latitude: number, longitude: number) {
    const listingId = BigInt(id);
    const changed = await this.prisma.$queryRaw<Array<{ latitude: Prisma.Decimal; longitude: Prisma.Decimal }>>`UPDATE listing_versions v
      SET latitude=${new Prisma.Decimal(latitude)}, longitude=${new Prisma.Decimal(longitude)}
      FROM listings l
      WHERE l.id=${listingId} AND l.owner_id=${ownerId}::uuid
        AND v.id IN (SELECT version_id FROM search_rooms() WHERE listing_id=l.id)
      RETURNING v.latitude, v.longitude`;
    if (changed.length) return { id, latitude: changed[0].latitude.toString(), longitude: changed[0].longitude.toString() };
    const listing = await this.prisma.listing.findUnique({ where: { id: listingId }, select: { ownerId: true } });
    if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    if (listing.ownerId !== ownerId) throw new ApiError(403, 'FORBIDDEN', 'Chỉ chủ tin mới được chỉnh vị trí.');
    throw new ApiError(409, 'LISTING_NOT_PUBLIC', 'Chỉ có thể chỉnh ghim tin đang được công khai.');
  }

  async saveFavorite(studentId: string, id: string) {
    const listingId = BigInt(id);
    const rows = await this.prisma.$queryRaw<Array<{ eligible: boolean }>>`WITH eligible AS MATERIALIZED (
        SELECT listing_id FROM search_rooms() WHERE listing_id=${listingId}
      ), inserted AS (
        INSERT INTO favorites(student_id, listing_id) SELECT ${studentId}::uuid, listing_id FROM eligible
        ON CONFLICT (student_id, listing_id) DO NOTHING RETURNING listing_id
      ), logged AS (
        INSERT INTO favorite_events(listing_id) SELECT listing_id FROM inserted
      ) SELECT EXISTS(SELECT 1 FROM eligible) AS eligible`;
    if (!rows[0]?.eligible) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin công khai.');
    return { listingId: id, saved: true };
  }

  async removeFavorite(studentId: string, id: string) {
    await this.prisma.favorite.deleteMany({ where: { studentId, listingId: BigInt(id) } });
    return { listingId: id, saved: false };
  }

  async favorites(studentId: string) {
    const rows = await this.prisma.$queryRaw<Array<{ listing_id: bigint }>>`SELECT f.listing_id FROM favorites f
      JOIN search_rooms() visible ON visible.listing_id=f.listing_id
      WHERE f.student_id=${studentId}::uuid ORDER BY f.saved_at DESC, f.listing_id DESC`;
    const result = [];
    for (const row of rows) {
      try { result.push(await this.publicDetail(row.listing_id.toString())); }
      catch (error) { if (!(error instanceof ApiError) || error.code !== 'LISTING_NOT_FOUND') throw error; }
    }
    return result;
  }

  async contacts(studentId: string) {
    const rows = await this.prisma.contactLog.findMany({ where: { studentId }, orderBy: { viewedAt: 'desc' } });
    return rows.map(row => ({ listingId: String(row.listingId), viewedAt: row.viewedAt }));
  }

  async contact(id: string, studentId: string) {
    try {
      const [row] = await this.prisma.$queryRaw<Array<{ contact_encrypted: string }>>`
        SELECT v.contact_encrypted FROM search_rooms() visible
        JOIN listing_versions v ON v.id=visible.version_id WHERE visible.listing_id=${BigInt(id)}`;
      if (!row) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
      const contact = decryptContact(row.contact_encrypted);
      await this.prisma.contactLog.create({ data: { studentId, listingId: BigInt(id) } });
      return { contact };
    } catch (error) { this.fail(error); }
  }

  async createContactRequest(studentId: string, id: string, message: string) {
    const listingId = BigInt(id);
    const rows = await this.prisma.$queryRaw<Array<{ id: bigint; created_at: Date }>>`WITH eligible AS MATERIALIZED (
        SELECT listing_id FROM search_rooms() WHERE listing_id=${listingId}
      ) INSERT INTO contact_requests(student_id, listing_id, message)
        SELECT ${studentId}::uuid, listing_id, ${message.trim()} FROM eligible
        RETURNING id, created_at`;
    if (!rows.length) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin công khai.');
    return { requestId: rows[0].id.toString(), listingId: id, status: 'pending', createdAt: rows[0].created_at.toISOString() };
  }

  async contactRequestsForStudent(studentId: string) {
    const rows = await this.prisma.contactRequest.findMany({ where: { studentId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
    return rows.map((row) => ({ requestId: row.id.toString(), listingId: row.listingId.toString(), message: row.message, status: 'pending', createdAt: row.createdAt.toISOString() }));
  }

  async contactRequestsForLandlord(ownerId: string) {
    const rows = await this.prisma.contactRequest.findMany({ where: { listing: { ownerId } }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
    return rows.map((row) => ({ requestId: row.id.toString(), listingId: row.listingId.toString(), message: row.message, status: 'pending', createdAt: row.createdAt.toISOString() }));
  }

  publicDetail(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const [visible] = await tx.$queryRaw<Array<{ version_id: bigint }>>`
        SELECT version_id FROM search_rooms() WHERE listing_id=${BigInt(id)}`;
      if (!visible) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
      const version = await tx.listingVersion.findUniqueOrThrow({
        where: { id: visible.version_id },
        include: { listing: true, area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } },
      });
      return this.serialize(version.listing, version, false);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async mine(ownerId: string, id: string) {
    const listing = await this.prisma.listing.findFirst({ where: { id: BigInt(id), ownerId }, include: { versions: { orderBy: { versionNo: 'desc' }, take: 1, include: { area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } } } } });
    if (!listing?.versions[0]) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Không tìm thấy tin đăng.');
    return this.serialize(listing, listing.versions[0], true);
  }

  async ownListings(ownerId: string) {
    const rows = await this.prisma.listing.findMany({
      where: { ownerId },
      orderBy: { id: 'desc' },
      include: {
        versions: {
          orderBy: { versionNo: 'desc' }, take: 1,
          include: {
            area: true, images: { orderBy: { position: 'asc' } },
            amenities: { include: { amenity: true } },
            logs: { orderBy: { decidedAt: 'desc' }, take: 1 },
          },
        },
      },
    });
    return rows.flatMap((listing) => {
      const version = listing.versions[0];
      if (!version) return [];
      return [{
        ...this.serialize(listing, version, false),
        decidedAt: version.logs[0]?.decidedAt,
        rejectionReason: version.status === ListingStatus.rejected ? version.logs[0]?.reason : undefined,
      }];
    });
  }

  async pending() {
    return this.prisma.listingVersion.findMany({ where: { status: ListingStatus.pending_review }, orderBy: { submittedAt: 'asc' }, include: { listing: true, area: true, images: { orderBy: { position: 'asc' } }, amenities: { include: { amenity: true } } } }).then((rows) => rows.map((version) => ({
      ...this.serialize(version.listing, version, false),
      versionId: version.id.toString(),
      submittedAt: version.submittedAt?.toISOString(),
    })));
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
      roomType: version.roomType, available: listing.available, title: version.title, description: version.description,
      area: { id: version.area.id.toString(), code: version.area.code, name: version.area.name },
      monthlyRentVnd: version.monthlyRentVnd.toString(), sizeM2: version.sizeM2.toString(), address: version.address,
      latitude: version.latitude?.toString() ?? null, longitude: version.longitude?.toString() ?? null,
      images: version.images.map((image) => imageUrl(image.objectKey)),
      imageKeys: includeContact ? version.images.map(image => image.objectKey) : undefined,
      amenities: version.amenities.map((item) => ({ id: item.amenity.id.toString(), code: item.amenity.code, name: item.amenity.name })),
      contact: includeContact ? decryptContact(version.contactEncrypted) : undefined,
    };
  }
}
