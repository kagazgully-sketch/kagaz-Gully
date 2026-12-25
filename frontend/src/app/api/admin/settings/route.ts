import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import {
  getBackendAdminKey,
  getBackendBaseUrl,
  isAdminAuthenticated,
} from '@/lib/adminAuth';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await fetch(`${getBackendBaseUrl()}/settings`, {
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch settings' },
      { status: 502 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.text();
    const res = await fetch(`${getBackendBaseUrl()}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': getBackendAdminKey(),
      },
      body,
    });

    const data = await res.json();
    if (res.ok) {
      revalidatePath('/', 'layout');
      revalidatePath('/');
    }
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update settings' },
      { status: 502 }
    );
  }
}
