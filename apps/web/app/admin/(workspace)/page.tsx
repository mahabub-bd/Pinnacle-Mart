import { requireSession } from '@/lib/auth';
import { Dashboard } from '@/components/admin/dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const user = await requireSession();
  return <Dashboard userName={user.name} />;
}

