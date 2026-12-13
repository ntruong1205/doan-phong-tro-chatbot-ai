import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

function key(): Buffer {
  const value = process.env.CONTACT_ENCRYPTION_KEY;
  if (!value) throw new Error('CONTACT_ENCRYPTION_KEY is required to store contact data.');
  const decoded = Buffer.from(value, 'base64');
  if (decoded.length !== 32) throw new Error('CONTACT_ENCRYPTION_KEY must be base64 for exactly 32 bytes.');
  return decoded;
}

export function encryptContact(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return `v1:${iv.toString('base64')}:${cipher.getAuthTag().toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptContact(value: string): string {
  const [version, iv, tag, payload] = value.split(':');
  if (version !== 'v1' || !iv || !tag || !payload) throw new Error('Unsupported encrypted contact value.');
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(payload, 'base64')), decipher.final()]).toString('utf8');
}
