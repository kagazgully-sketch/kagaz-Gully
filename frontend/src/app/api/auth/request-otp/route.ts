import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const res = await fetch(`${getBackendBaseUrl()}/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Failed to send login code.',
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Auth server is unreachable.' },
      { status: 502 }
    );
  }
}
