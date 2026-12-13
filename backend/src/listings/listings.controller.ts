import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { Role } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import type { AuthenticatedUser } from '../auth/role';
import { ApiError } from '../http/api-error';
import type { ListingInput, ModerationInput } from './listings.dto';
import { ListingsService } from './listings.service';

const listingFields = ['roomType','areaId','title','description','monthlyRentVnd','sizeM2','address','latitude','longitude','contact','imageKeys','amenityIds'];
function objectBody(body: unknown, fields: string[]): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu gửi lên không hợp lệ.');
  const extra = Object.keys(body).filter((key) => !fields.includes(key));
  if (extra.length) throw new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu gửi lên không hợp lệ.', extra.map((field) => ({ field, issue: 'whitelistValidation' })));
  if (Object.keys(body).length === 0) throw new ApiError(400, 'VALIDATION_ERROR', 'Cần gửi ít nhất một trường.');
  return body as Record<string, unknown>;
}
function idValue(id: string): string {
  if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) throw new ApiError(400, 'INVALID_ID', 'Mã tin không hợp lệ.');
  return id;
}

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Public()
  @Get()
  list(@Query() query: Record<string, string | string[] | undefined>) {
    return this.listings.publicList(query);
  }

  @Roles(Role.Landlord)
  @Get('mine')
  ownListings(@CurrentUser() user: AuthenticatedUser) {
    return this.listings.ownListings(user.id);
  }

  @Roles(Role.Landlord)
  @Get('drafts')
  drafts(@CurrentUser() user: AuthenticatedUser) { return this.listings.drafts(user.id); }

  @Roles(Role.Landlord)
  @Post('drafts')
  draft(@CurrentUser() user: AuthenticatedUser, @Body() body: ListingInput) {
    return this.listings.saveDraft(user.id, objectBody(body, listingFields));
  }

  @Roles(Role.Landlord)
  @Patch('drafts/:id')
  patchDraft(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: ListingInput) {
    return this.listings.saveDraft(user.id, objectBody(body, listingFields), idValue(id));
  }

  @Roles(Role.Landlord)
  @Delete('drafts/:id')
  deleteDraft(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.listings.deleteDraft(user.id, idValue(id));
  }

  @Public()
  @Get(':id')
  detail(@Param('id') id: string) { return this.listings.publicDetail(idValue(id)); }

  @Roles(Role.Landlord)
  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() body: ListingInput) {
    const { draftId, ...input } = objectBody(body, [...listingFields, 'draftId']);
    if (draftId !== undefined && typeof draftId !== 'string') throw new ApiError(400, 'INVALID_ID', 'Mã nháp không hợp lệ.');
    return this.listings.create(user.id, input, draftId === undefined ? undefined : idValue(draftId));
  }

  @Roles(Role.Landlord)
  @Get('mine/:id')
  mine(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.listings.mine(user.id, idValue(id)); }

  @Roles(Role.Landlord)
  @Patch(':id')
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: ListingInput) {
    return this.listings.update(user.id, idValue(id), objectBody(body, listingFields) as ListingInput);
  }

  @Roles(Role.Landlord)
  @Post(':id/reopen')
  reopen(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.listings.reopen(user.id, idValue(id));
  }

  @Roles(Role.Landlord)
  @Post(':id/hide')
  hide(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.listings.hide(user.id, idValue(id)); }

  @Roles(Role.Landlord)
  @Patch(':id/availability')
  availability(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: { available: boolean }) {
    const value = objectBody(body, ['available']).available;
    if (typeof value !== 'boolean') throw new ApiError(400, 'VALIDATION_ERROR', 'available phải là boolean.');
    return this.listings.availability(user.id, idValue(id), value);
  }

  @Roles(Role.Admin)
  @Get('moderation/pending')
  pending() { return this.listings.pending(); }

  @Roles(Role.Admin)
  @Post('moderation/:versionId/approve')
  approve(@CurrentUser() user: AuthenticatedUser, @Param('versionId') id: string) { return this.listings.moderate(user.id, idValue(id), 'approved'); }

  @Roles(Role.Admin)
  @Post('moderation/:versionId/reject')
  reject(@CurrentUser() user: AuthenticatedUser, @Param('versionId') id: string, @Body() body: ModerationInput) {
    const input = objectBody(body, ['reason']) as ModerationInput;
    if (input.reason !== undefined && typeof input.reason !== 'string') throw new ApiError(400, 'VALIDATION_ERROR', 'reason phải là chuỗi.');
    return this.listings.moderate(user.id, idValue(id), 'rejected', input.reason);
  }
}

@Controller()
export class ListingDiscoveryController {
  constructor(private readonly listings: ListingsService) {}

  @Public()
  @Get('areas')
  areas() { return this.listings.catalog('area'); }

  @Public()
  @Get('amenities')
  amenities() { return this.listings.catalog('amenity'); }

  @Roles(Role.Student)
  @Get('contacts/mine')
  contacts(@CurrentUser() user: AuthenticatedUser) { return this.listings.contacts(user.id); }

  @Roles(Role.Student)
  @Post('favorites/:id')
  favorite(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.listings.saveFavorite(user.id, idValue(id));
  }

  @Roles(Role.Student)
  @Get(['me/favorites', 'favorites'])
  favorites(@CurrentUser() user: AuthenticatedUser) { return this.listings.favorites(user.id); }

  @Roles(Role.Student)
  @Put('listings/:id/favorite')
  saveFavorite(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.listings.saveFavorite(user.id, idValue(id)); }

  @Roles(Role.Student)
  @Delete(['listings/:id/favorite', 'favorites/:id'])
  removeFavorite(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.listings.removeFavorite(user.id, idValue(id)); }

  @Roles(Role.Student)
  @Get('listings/:id/contact')
  contact(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.listings.contact(idValue(id), user.id); }

  @Roles(Role.Student)
  @Post('listings/:id/contact-requests')
  contactRequest(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: { message?: string }) {
    const input = objectBody(body, ['message']);
    if (typeof input.message !== 'string' || !input.message.trim() || Array.from(input.message).length > 300) {
      throw new ApiError(400, 'INVALID_CONTACT_REQUEST', 'Nội dung liên hệ phải có từ 1 đến 300 ký tự.');
    }
    return this.listings.createContactRequest(user.id, idValue(id), input.message);
  }

  @Roles(Role.Student)
  @Get('me/contact-requests')
  myContactRequests(@CurrentUser() user: AuthenticatedUser) { return this.listings.contactRequestsForStudent(user.id); }

  @Roles(Role.Landlord)
  @Get('landlord/contact-requests')
  landlordContactRequests(@CurrentUser() user: AuthenticatedUser) { return this.listings.contactRequestsForLandlord(user.id); }

  @Roles(Role.Landlord)
  @Patch('listings/:id/location')
  updateLocation(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: { latitude?: number; longitude?: number }) {
    const input = objectBody(body, ['latitude', 'longitude']);
    if (Object.keys(input).length !== 2 || typeof input.latitude !== 'number' || typeof input.longitude !== 'number'
      || !Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)
      || input.latitude < -90 || input.latitude > 90 || input.longitude < -180 || input.longitude > 180) {
      throw new ApiError(400, 'INVALID_COORDINATES', 'Tọa độ không hợp lệ.');
    }
    return this.listings.updateLocation(user.id, idValue(id), input.latitude, input.longitude);
  }
}
