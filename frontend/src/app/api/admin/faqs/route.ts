import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/faqs/admin', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/faqs', {
    method: 'POST',
    request,
    revalidateHome: true,
  });
}
