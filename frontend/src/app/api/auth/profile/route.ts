import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';
import { getUserSessionToken } from '@/lib/userAuth';

export async function PATCH(request: Request) {
  const token = await getUserSessionToken();
  if (!token) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const res = await fetch(`${getBackendBaseUrl()}/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-token': token,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Failed to update profile.',
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Server unreachable.' },
      { status: 502 }
    );
  }
}
