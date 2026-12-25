import { proxyAdminRequest } from '@/lib/adminProxy';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAdminRequest(`/collections/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    request,
    revalidateHome: true,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAdminRequest(`/collections/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    revalidateHome: true,
  });
}
