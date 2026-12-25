import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import {
  getBackendAdminKey,
  getBackendBaseUrl,
  isAdminAuthenticated,
} from '@/lib/adminAuth';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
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

    const res = await fetch(`${getBackendBaseUrl()}/packs/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers,
      body,
    });

    const data = await res.json();
    if (res.ok) revalidatePath('/');
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update pack' },
      { status: 502 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const res = await fetch(`${getBackendBaseUrl()}/packs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-api-key': getBackendAdminKey() },
    });

    const data = await res.json();
    if (res.ok) revalidatePath('/');
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to delete pack' },
      { status: 502 }
    );
  }
}
