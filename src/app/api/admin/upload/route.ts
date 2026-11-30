import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { saveUploadedImage, UploadValidationError } from '@/lib/uploads';

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Vui lòng chọn tệp hình ảnh để tải lên' },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = saveUploadedImage(buffer, file.name);

    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể tải ảnh lên, vui lòng thử lại' },
      { status: 500 },
    );
  }
}
