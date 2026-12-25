import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthenticated,
  verifyAdminCredentials,
} from '@/lib/adminAuth';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const adminId = typeof body?.adminId === 'string' ? body.adminId : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!verifyAdminCredentials(adminId, password)) {
      return NextResponse.json(
        { success: false, message: 'Invalid Admin ID or password.' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Login failed.' },
      { status: 500 }
    );
  }
}
