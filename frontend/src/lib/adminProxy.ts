import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import {
  getBackendAdminKey,
  getBackendBaseUrl,
  isAdminAuthenticated,
} from './adminAuth';

export async function proxyAdminRequest(
  backendPath: string,
  options: {
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    request?: Request;
    revalidateHome?: boolean;
  }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const headers: Record<string, string> = {
      'x-api-key': getBackendAdminKey(),
    };

    let body: BodyInit | undefined;
    if (options.request && options.method !== 'GET' && options.method !== 'DELETE') {
      const contentType = options.request.headers.get('content-type') || '';
      if (contentType.includes('multipart/form-data')) {
        body = await options.request.formData();
      } else {
        headers['Content-Type'] = 'application/json';
        body = await options.request.text();
      }
    }

    const res = await fetch(`${getBackendBaseUrl()}${backendPath}`, {
      method: options.method,
      headers,
      body,
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && options.revalidateHome) {
      revalidatePath('/');
    }

    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to reach backend' },
      { status: 502 }
    );
  }
}
