import { NextResponse } from 'next/server';
import { getSessionUser } from './auth';
import type { PublicUser } from './types';

export async function requireAdmin(): Promise<
  { user: PublicUser; response?: never } | { user?: never; response: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { error: 'Vui lòng đăng nhập' },
        { status: 401 },
      ),
    };
  }
  if (user.role !== 'ADMIN') {
    return {
      response: NextResponse.json(
        { error: 'Bạn không có quyền truy cập chức năng quản trị' },
        { status: 403 },
      ),
    };
  }
  return { user };
}
