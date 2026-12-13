export const roomTypes = ['room', 'studio', 'apartment', 'shared'];
export interface ListingInput {
  roomType?: string;
  areaId?: number;
  title?: string;
  description?: string;
  monthlyRentVnd?: number;
  sizeM2?: number;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  contact?: string;
  imageKeys?: string[];
  amenityIds?: number[];
}

export interface ModerationInput { reason?: string; }

export function assertListingInput(input: ListingInput, creating = false): void {
  if (input.roomType !== undefined && !roomTypes.includes(input.roomType)) throw new Error('INVALID_ROOM_TYPE');
  const required = ['areaId', 'title', 'description', 'monthlyRentVnd', 'sizeM2', 'address', 'contact'];
  if (creating && required.some((key) => input[key as keyof ListingInput] === undefined)) {
    throw new Error('MISSING_REQUIRED_FIELDS');
  }
  for (const field of ['title', 'description', 'address', 'contact'] as const) {
    if (input[field] !== undefined && typeof input[field] !== 'string') throw new Error('INVALID_' + field.toUpperCase());
  }
  for (const field of ['areaId', 'monthlyRentVnd', 'sizeM2'] as const) {
    if (input[field] !== undefined && typeof input[field] !== 'number') throw new Error('INVALID_' + field.toUpperCase());
  }
  for (const field of ['latitude', 'longitude'] as const) {
    if (input[field] !== undefined && input[field] !== null && typeof input[field] !== 'number') throw new Error('INVALID_COORDINATES');
  }
  if (input.imageKeys !== undefined && (!Array.isArray(input.imageKeys) || input.imageKeys.length > 20 ||
      input.imageKeys.some(key => typeof key !== 'string' || key.length > 255 ||
        !/^[a-zA-Z0-9_-][a-zA-Z0-9_.\/-]*$/.test(key) || key.includes('..')))) throw new Error('INVALID_IMAGE_KEY');
  if (Array.isArray(input.amenityIds) && (input.amenityIds.length > 100 ||
      new Set(input.amenityIds).size !== input.amenityIds.length)) throw new Error('INVALID_AMENITY');
  if (input.amenityIds !== undefined && (!Array.isArray(input.amenityIds) || input.amenityIds.some((id) => typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0))) throw new Error('INVALID_AMENITY');
  if (input.title !== undefined && !input.title.trim()) throw new Error('INVALID_TITLE');
  if (input.description !== undefined && !input.description.trim()) throw new Error('INVALID_DESCRIPTION');
  if (input.address !== undefined && !input.address.trim()) throw new Error('INVALID_ADDRESS');
  if (input.contact !== undefined && !input.contact.trim()) throw new Error('INVALID_CONTACT');
  if (input.monthlyRentVnd !== undefined && (!Number.isSafeInteger(input.monthlyRentVnd) || input.monthlyRentVnd <= 0)) throw new Error('INVALID_RENT');
  if (input.sizeM2 !== undefined && (!Number.isFinite(input.sizeM2) || input.sizeM2 < 0.01 || input.sizeM2 > 99999999.99)) throw new Error('INVALID_SIZE');
  if (input.areaId !== undefined && (!Number.isSafeInteger(input.areaId) || input.areaId <= 0)) throw new Error('INVALID_AREA');
  if (creating && (input.latitude == null) !== (input.longitude == null)) throw new Error('INVALID_COORDINATES');
  if ((input.latitude === null) !== (input.longitude === null)) throw new Error('INVALID_COORDINATES');
  if (input.latitude !== undefined && input.latitude !== null && (!Number.isFinite(input.latitude) || input.latitude < -90 || input.latitude > 90)) throw new Error('INVALID_COORDINATES');
  if (input.longitude !== undefined && input.longitude !== null && (!Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180)) throw new Error('INVALID_COORDINATES');
}
