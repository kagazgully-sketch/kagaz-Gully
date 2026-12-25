import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const cfCountry = request.headers.get('cf-ipcountry');
    const vercelCountry = request.headers.get('x-vercel-ip-country');
    if (cfCountry) headers['cf-ipcountry'] = cfCountry;
    if (vercelCountry) headers['x-vercel-ip-country'] = vercelCountry;
    if (process.env.NODE_ENV !== 'production') {
      const cookieHeader = request.headers.get('cookie') || '';
      const match = cookieHeader.match(/(?:^|;\s*)kg_country=([A-Z]{2})/);
      if (match) headers['x-country-override'] = match[1];
    }

    const res = await fetch(`${getBackendBaseUrl()}/orders/checkout`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({
      success: false,
      message: 'Unexpected response from payment server.',
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Payment server is unreachable.' },
      { status: 502 }
    );
  }
}
