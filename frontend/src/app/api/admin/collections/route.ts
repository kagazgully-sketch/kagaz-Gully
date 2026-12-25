import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/collections', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/collections', {
    method: 'POST',
    request,
    revalidateHome: true,
  });
}
