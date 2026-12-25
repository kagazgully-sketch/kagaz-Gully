import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const res = await fetch(`${getBackendBaseUrl()}/reviews`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Unexpected response from server.',
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message:
          'Backend server is offline or restarting. Please start/restart the backend server and try again.',
      },
      { status: 502 }
    );
  }
}
