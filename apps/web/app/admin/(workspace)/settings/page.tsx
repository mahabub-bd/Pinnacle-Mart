import { requireSession } from '@/lib/auth';
import { SettingsForm } from '@/components/admin/settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const user = await requireSession();
  return <SettingsForm role={user.role} />;
}

