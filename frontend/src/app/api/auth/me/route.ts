import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';
import { getUserSessionToken } from '@/lib/userAuth';

export async function GET() {
  const token = await getUserSessionToken();
  if (!token) {
    return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  }

  try {
    const res = await fetch(`${getBackendBaseUrl()}/auth/me`, {
      method: 'GET',
      headers: { 'x-user-token': token },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({
      success: false,
      authenticated: false,
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Server unreachable.' },
      { status: 502 }
    );
  }
}
