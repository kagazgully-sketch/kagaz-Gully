import { proxyAdminRequest } from '@/lib/adminProxy';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAdminRequest(`/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    revalidateHome: true,
  });
}
