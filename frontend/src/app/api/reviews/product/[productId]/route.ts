import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function GET(
  _request: Request,
  context: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await context.params;
    const res = await fetch(
      `${getBackendBaseUrl()}/reviews/product/${encodeURIComponent(productId)}`,
      { cache: 'no-store' }
    );
    const data = await res.json().catch(() => ({
      success: false,
      reviews: [],
    }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        reviews: [],
        message: 'Backend server is not reachable.',
      },
      { status: 502 }
    );
  }
}
