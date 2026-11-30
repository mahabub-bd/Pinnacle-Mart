import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { UserManager } from '@/components/admin/user-manager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const user = await requireSession();
  if (user.role !== 'ADMIN') redirect('/admin');

  return <UserManager currentUserId={user.id} />;
}
