import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { isAdminAuthenticated } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuth={authenticated} />;
}
