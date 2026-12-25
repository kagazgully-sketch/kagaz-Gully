import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/videos/admin', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/videos', {
    method: 'POST',
    request,
    revalidateHome: true,
  });
}
