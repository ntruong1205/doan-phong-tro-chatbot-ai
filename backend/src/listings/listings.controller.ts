import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { Role } from '../auth/role';
import { Roles } from '../auth/roles.decorator';
import type { AuthenticatedUser } from '../auth/role';
import { ApiError } from '../http/api-error';
import type { ListingInput, ModerationInput } from './listings.dto';
import { ListingsService } from './listings.service';

const listingFields = ['areaId','title','description','monthlyRentVnd','sizeM2','address','latitude','longitude','contact','imageKeys','amenityIds'];
function objectBody(body: unknown, fields: string[]): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu gửi lên không hợp lệ.');
  const extra = Object.keys(body).filter((key) => !fields.includes(key));
  if (extra.length) throw new ApiError(400, 'VALIDATION_ERROR', 'Dữ liệu gửi lên không hợp lệ.', extra.map((field) => ({ field, issue: 'whitelistValidation' })));
  if (Object.keys(body).length === 0) throw new ApiError(400, 'VALIDATION_ERROR', 'Cần gửi ít nhất một trường.');
  return body as Record<string, unknown>;
}
function idValue(id: string): string {
  if (!/^\d+$/.test(id) || BigInt(id) <= 0n) throw new ApiError(400, 'INVALID_ID', 'Mã tin không hợp lệ.');
  return id;
}

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Public()
  @Get()
  list(@Query() query: { areaId?: string; minRent?: string; maxRent?: string; amenityIds?: string }) {
    return this.listings.publicList(query);
  }

  @Public()
  @Get(':id')
  detail(@Param('id') id: string) { return this.listings.publicDetail(idValue(id)); }

  @Roles(Role.Landlord)
  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() body: ListingInput) {
    return this.listings.create(user.id, objectBody(body, listingFields) as ListingInput);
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
