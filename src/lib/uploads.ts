import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
const DEFAULT_UPLOADS_DIR = path.join(process.cwd(), 'data', 'uploads');
const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|gif)$/;

export class UploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UploadValidationError';
  }
}

interface DetectedImageType {
  ext: 'png' | 'jpg' | 'webp' | 'gif';
  contentType: string;
}

function detectImageType(data: Buffer): DetectedImageType | null {
  if (data.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47 &&
    data[4] === 0x0d &&
    data[5] === 0x0a &&
    data[6] === 0x1a &&
    data[7] === 0x0a
  ) {
    return { ext: 'png', contentType: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return { ext: 'jpg', contentType: 'image/jpeg' };
  }

  // GIF: GIF87a or GIF89a
  const header6 = data.subarray(0, 6).toString('ascii');
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return { ext: 'gif', contentType: 'image/gif' };
  }

  // WEBP: RIFF....WEBP
  const riff = data.subarray(0, 4).toString('ascii');
  const webp = data.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { ext: 'webp', contentType: 'image/webp' };
  }

  return null;
}

function contentTypeForExtension(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/gif';
}

export function saveUploadedImage(
  data: Buffer,
  originalName: string,
  uploadsDir = DEFAULT_UPLOADS_DIR,
): { filename: string; imageUrl: string } {
  if (data.length === 0) {
    throw new UploadValidationError('Tệp hình ảnh trống');
  }
  if (data.length > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError('Kích thước ảnh tối đa là 5MB');
  }

  const detected = detectImageType(data);
  if (!detected) {
    throw new UploadValidationError(
      'Chỉ hỗ trợ tệp ảnh hợp lệ định dạng PNG, JPG, WEBP hoặc GIF',
    );
  }

  const baseName = path
    .basename(originalName || 'product', path.extname(originalName || ''))
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);

  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const filename = `orca-${baseName || 'image'}-${uniqueSuffix}.${detected.ext}`;

  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, filename), data);

  return {
    filename,
    imageUrl: `/api/uploads/${filename}`,
  };
}

export function readUploadedImage(
  filename: string,
  uploadsDir = DEFAULT_UPLOADS_DIR,
): { data: Buffer; contentType: string } | null {
  if (!SAFE_FILENAME_RE.test(filename)) {
    return null;
  }

  const resolvedDir = path.resolve(uploadsDir);
  const targetPath = path.resolve(resolvedDir, filename);
  if (!targetPath.startsWith(resolvedDir + path.sep)) {
    return null;
  }

  if (!fs.existsSync(targetPath)) {
    return null;
  }

  return {
    data: fs.readFileSync(targetPath),
    contentType: contentTypeForExtension(filename),
  };
}
