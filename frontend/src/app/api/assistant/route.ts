import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const res = await fetch(`${getBackendBaseUrl()}/assistant/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({
      success: false,
      reply: 'Sorry, helper is temporarily unavailable.',
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        reply: 'Helper server is currently offline. Please try again in a moment.',
      },
      { status: 502 }
    );
  }
}
