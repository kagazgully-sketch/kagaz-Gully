import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function GET() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/products`, {
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({ products: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, products: [] },
      { status: 502 }
    );
  }
}
