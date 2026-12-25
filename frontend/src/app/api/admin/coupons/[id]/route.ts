import { proxyAdminRequest } from '@/lib/adminProxy';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAdminRequest(`/coupons/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    request,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAdminRequest(`/coupons/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
