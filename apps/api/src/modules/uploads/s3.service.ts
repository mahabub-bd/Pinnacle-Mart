import { BadRequestException, Injectable } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomBytes } from 'node:crypto';

export interface UploadedImage {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

/**
 * Uploads images to any S3-compatible storage (AWS S3, Backblaze B2,
 * Wasabi, Cloudflare R2, MinIO...). Configured via environment:
 *
 *   S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY
 *   S3_ENDPOINT        (optional — for S3-compatible providers; enables path-style addressing)
 *   S3_PUBLIC_BASE_URL (optional — CDN/custom domain; defaults to the bucket's public endpoint)
 */
@Injectable()
export class S3Service {
  private readonly client?: S3Client;
  private readonly bucket?: string;
  private readonly publicBase?: string;

  constructor() {
    const {
      S3_BUCKET,
      S3_REGION,
      S3_ACCESS_KEY_ID,
      S3_SECRET_ACCESS_KEY,
      S3_ENDPOINT,
      S3_PUBLIC_BASE_URL,
    } = process.env;

    if (S3_BUCKET && S3_REGION && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY) {
      this.bucket = S3_BUCKET;
      this.client = new S3Client({
        region: S3_REGION,
        endpoint: S3_ENDPOINT || undefined,
        // Non-AWS providers (R2, MinIO, B2...) use path-style URLs.
        forcePathStyle: Boolean(S3_ENDPOINT),
        credentials: {
          accessKeyId: S3_ACCESS_KEY_ID,
          secretAccessKey: S3_SECRET_ACCESS_KEY,
        },
      });
      this.publicBase = (S3_PUBLIC_BASE_URL || `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com`).replace(/\/+$/, '');
    }
  }

  get configured(): boolean {
    return this.client !== undefined;
  }

  async uploadImage(file: UploadedImage): Promise<{ url: string; key: string }> {
    if (!this.client || !this.bucket || !this.publicBase) {
      throw new BadRequestException(
        'File storage is not configured. Set the S3_* environment variables on the server.',
      );
    }

    const ext = EXT_BY_MIME[file.mimetype] ?? this.extFromName(file.originalname);
    if (!ext) {
      throw new BadRequestException('Unsupported image type.');
    }

    const now = new Date();
    const key = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${randomBytes(12).toString('hex')}${ext}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return { url: `${this.publicBase}/${key}`, key };
  }

  private extFromName(name: string): string | undefined {
    const ext = name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
    return ext && ext.length <= 5 ? ext : undefined;
  }
}
