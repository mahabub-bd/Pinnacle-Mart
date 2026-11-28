import { requireSession } from '@/lib/auth';
import { AdminShell } from '@/components/admin/shell';

export const dynamic = 'force-dynamic';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  return <AdminShell user={user}>{children}</AdminShell>;
}
