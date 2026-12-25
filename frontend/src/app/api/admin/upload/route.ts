import { NextResponse } from 'next/server';
import {
  getBackendAdminKey,
  getBackendBaseUrl,
  isAdminAuthenticated,
} from '@/lib/adminAuth';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const type = formData.get('type') === 'video' ? 'video' : 'image';
    formData.delete('type');

    const res = await fetch(`${getBackendBaseUrl()}/upload/${type}`, {
      method: 'POST',
      headers: {
        'x-api-key': getBackendAdminKey(),
      },
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Media upload failed' },
      { status: 502 }
    );
  }
}
