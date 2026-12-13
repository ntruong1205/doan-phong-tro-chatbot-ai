import { Controller, Get, Header, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Public } from '../auth/public.decorator';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/role';
import { ApiError } from '../http/api-error';

const filename = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/;
const directory = () => resolve(process.env.MEDIA_DIR || 'uploads');
export function imageUrl(key: string) {
  return filename.test(key) ? '/api/v1/media/' + key : key;
}

@Controller('media')
export class MediaController {
  @Roles(Role.Landlord)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5242880, files: 1, fields: 0 } }))
  async upload(@UploadedFile() file?: { buffer: Buffer }) {
    let bytes: Buffer;
    try {
      if (!file?.buffer.length) throw new Error();
      const image = sharp(file.buffer, { limitInputPixels: 20000000 });
      const meta = await image.metadata();
      if (!['png', 'jpeg', 'webp'].includes(meta.format) || (meta.pages ?? 1) > 1) throw new Error();
      bytes = await image.rotate().resize({ width: 1920, withoutEnlargement: true }).webp().toBuffer();
    } catch {
      throw new ApiError(400, 'INVALID_IMAGE', 'Cần ảnh JPEG, PNG hoặc WebP hợp lệ.');
    }
    const objectKey = randomUUID() + '.webp';
    await mkdir(directory(), { recursive: true });
    await writeFile(resolve(directory(), objectKey), bytes, { flag: 'wx' });
    return { objectKey, url: imageUrl(objectKey) };
  }

  @Public()
  @Get(':key')
  @Header('X-Content-Type-Options', 'nosniff')
  async read(@Param('key') key: string) {
    if (!filename.test(key)) throw new ApiError(404, 'IMAGE_NOT_FOUND', 'Không tìm thấy ảnh.');
    const bytes = await readFile(resolve(directory(), key)).catch(() => null);
    if (!bytes) throw new ApiError(404, 'IMAGE_NOT_FOUND', 'Không tìm thấy ảnh.');
    return new StreamableFile(bytes, { type: 'image/webp' });
  }
}
