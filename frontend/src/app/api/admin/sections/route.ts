import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/sections/admin', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/sections', {
    method: 'POST',
    request,
    revalidateHome: true,
  });
}
