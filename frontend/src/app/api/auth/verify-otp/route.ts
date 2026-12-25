import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';
import { attachUserSessionCookie } from '@/lib/userAuth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const res = await fetch(`${getBackendBaseUrl()}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Verification failed.',
    }));

    if (!res.ok || !data?.token) {
      return NextResponse.json(
        { success: false, message: data?.message || 'Invalid code.' },
        { status: res.status || 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      user: data.user,
    });
    attachUserSessionCookie(response, data.token);
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Auth server is unreachable.' },
      { status: 502 }
    );
  }
}
