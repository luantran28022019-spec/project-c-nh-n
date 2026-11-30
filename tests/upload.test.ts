import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  readUploadedImage,
  saveUploadedImage,
  UploadValidationError,
} from '@/lib/uploads';

const tempDirs: string[] = [];

function createTempUploadsDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orca-uploads-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

// Minimal valid 1x1 PNG header + bytes
const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52,
]);

describe('image uploads module', () => {
  it('test_save_and_read_valid_png_image', () => {
    const dir = createTempUploadsDir();
    const saved = saveUploadedImage(VALID_PNG_BYTES, 'laptop.png', dir);

    expect(saved.filename).toMatch(/^orca-[a-z0-9-]+\.png$/);
    expect(saved.imageUrl).toBe(`/api/uploads/${saved.filename}`);

    const readBack = readUploadedImage(saved.filename, dir);
    expect(readBack).not.toBeNull();
    expect(readBack!.contentType).toBe('image/png');
    expect(Buffer.compare(readBack!.data, VALID_PNG_BYTES)).toBe(0);
  });

  it('test_rejects_invalid_file_type_or_spoofed_magic_bytes', () => {
    const dir = createTempUploadsDir();
    const htmlBytes = Buffer.from('<script>alert(1)</script>', 'utf8');

    expect(() =>
      saveUploadedImage(htmlBytes, 'evil.html', dir),
    ).toThrow(UploadValidationError);

    // Spoofed .png extension with HTML payload
    expect(() =>
      saveUploadedImage(htmlBytes, 'fake.png', dir),
    ).toThrow(UploadValidationError);

    // Empty file
    expect(() =>
      saveUploadedImage(Buffer.alloc(0), 'empty.png', dir),
    ).toThrow(UploadValidationError);
  });

  it('test_read_uploaded_image_rejects_path_traversal', () => {
    const dir = createTempUploadsDir();

    expect(readUploadedImage('../secret.png', dir)).toBeNull();
    expect(readUploadedImage('sub/file.png', dir)).toBeNull();
    expect(readUploadedImage('missing.png', dir)).toBeNull();
  });
});
