import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/coupons/admin', { method: 'GET' });
}

export function POST(request: Request) {
  return proxyAdminRequest('/coupons', { method: 'POST', request });
}
