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
    const res = await fetch(`${getBackendBaseUrl()}/packs/admin`, {
      headers: { 'x-api-key': getBackendAdminKey() },
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to reach backend' },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    const headers: Record<string, string> = {
      'x-api-key': getBackendAdminKey(),
    };

    let body: BodyInit;
    if (contentType.includes('multipart/form-data')) {
      body = await request.formData();
    } else {
      headers['Content-Type'] = 'application/json';
      body = await request.text();
    }

    const res = await fetch(`${getBackendBaseUrl()}/packs`, {
      method: 'POST',
      headers,
      body,
    });

    const data = await res.json();
    if (res.ok) revalidatePath('/');
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to create pack' },
      { status: 502 }
    );
  }
}
