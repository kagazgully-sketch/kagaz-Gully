import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/orders/admin', { method: 'GET' });
}
