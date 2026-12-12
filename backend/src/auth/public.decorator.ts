import { Reflector } from '@nestjs/core';

export const PublicMetadata = Reflector.createDecorator<boolean>();

export function Public() {
  return PublicMetadata(true);
}
