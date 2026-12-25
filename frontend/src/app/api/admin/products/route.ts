import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/products/admin', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/products', {
    method: 'POST',
    request,
    revalidateHome: true,
  });
}
