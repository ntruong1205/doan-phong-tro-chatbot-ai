import type { JwtModuleOptions } from '@nestjs/jwt';

export const JWT_TTL_SECONDS = Symbol('JWT_TTL_SECONDS');

export function readJwtTtlSeconds(): number {
  const raw = process.env.JWT_TTL_SECONDS ?? '900';
  const seconds = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(seconds) || seconds < 1) {
    throw new Error('JWT_TTL_SECONDS must be a positive integer.');
  }
  return seconds;
}

export function jwtModuleOptions(): JwtModuleOptions {
  const secret = process.env.JWT_SECRET;
  const issuer = process.env.JWT_ISSUER ?? 'phongtro-api';
  const audience = process.env.JWT_AUDIENCE ?? 'phongtro-clients';
  if (!secret || Buffer.byteLength(secret) < 32 || !issuer.trim() || !audience.trim()) {
    throw new Error('Configure JWT_SECRET (at least 32 bytes), JWT_ISSUER and JWT_AUDIENCE.');
  }

  return {
    secret,
    signOptions: { algorithm: 'HS256', expiresIn: readJwtTtlSeconds(), issuer, audience },
    verifyOptions: { algorithms: ['HS256'], issuer, audience },
  };
}
