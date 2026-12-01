import { AccountJournalView } from '@/components/admin/account-journal-view';

export const metadata = { title: 'Account journal · Admin' };

export default async function AdminAccountJournalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AccountJournalView accountId={id} />;
}
