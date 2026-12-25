import { NextResponse } from 'next/server';
import { getBackendBaseUrl } from '@/lib/adminAuth';

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string; productId: string }> }
) {
  try {
    const { token, productId } = await context.params;
    const res = await fetch(
      `${getBackendBaseUrl()}/orders/download/${encodeURIComponent(token)}/${encodeURIComponent(productId)}`,
      { cache: 'no-store' }
    );

    if (!res.ok) {
      const errData = await res.json().catch(() => ({
        success: false,
        message: 'Download unavailable',
      }));
      return NextResponse.json(errData, { status: res.status });
    }

    const pdfBytes = await res.arrayBuffer();
    const disposition =
      res.headers.get('content-disposition') ||
      'attachment; filename="kagaz-gully-pack.pdf"';

    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': disposition,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to download PDF.' },
      { status: 502 }
    );
  }
}
