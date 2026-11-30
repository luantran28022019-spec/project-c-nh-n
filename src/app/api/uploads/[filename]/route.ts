import { NextResponse } from 'next/server';
import { readUploadedImage } from '@/lib/uploads';

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const image = readUploadedImage(filename);

  if (!image) {
    return NextResponse.json(
      { error: 'Không tìm thấy hình ảnh' },
      { status: 404 },
    );
  }

  return new NextResponse(new Uint8Array(image.data), {
    status: 200,
    headers: {
      'Content-Type': image.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
