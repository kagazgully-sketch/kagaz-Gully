import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function GET() {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/coupons/active`, {
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({ coupons: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, coupons: [], message: 'Could not load coupons' },
      { status: 502 }
    );
  }
}
