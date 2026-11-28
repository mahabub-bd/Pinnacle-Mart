import { requireSession } from '@/lib/auth';
import { InquiryBoard } from '@/components/admin/inquiry-board';

export const dynamic = 'force-dynamic';

export default async function AdminInquiriesPage() {
  const user = await requireSession();
  return <InquiryBoard role={user.role} />;
}

