import { Reflector } from '@nestjs/core';
import type { Role } from './role';

export const RoleMetadata = Reflector.createDecorator<Role[]>();

export function Roles(...roles: Role[]) {
  return RoleMetadata(roles);
}
