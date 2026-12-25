import { proxyAdminRequest } from '@/lib/adminProxy';

export function GET() {
  return proxyAdminRequest('/reviews/admin', { method: 'GET' });
}
