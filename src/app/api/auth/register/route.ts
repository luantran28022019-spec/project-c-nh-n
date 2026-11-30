import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import {
  DuplicateEmailError,
  registerUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      phone?: unknown;
      address?: unknown;
    } | null;

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Dữ liệu đăng ký không hợp lệ' },
        { status: 400 },
      );
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const address = typeof body.address === 'string' ? body.address.trim() : '';

    if (!name) {
      return NextResponse.json(
        { error: 'Vui lòng nhập họ tên' },
        { status: 400 },
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Email không hợp lệ' },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Mật khẩu phải có ít nhất 6 ký tự' },
        { status: 400 },
      );
    }

    const db = getDb();
    const user = registerUser(db, {
      name,
      email,
      password,
      phone,
      address,
    });

    const token = signSessionToken({ userId: user.id, role: user.role });
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: 'Đã xảy ra lỗi khi đăng ký tài khoản' },
      { status: 500 },
    );
  }
}
