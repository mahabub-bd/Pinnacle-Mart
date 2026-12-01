import { InquiryBoard } from '@/components/admin/inquiry-board';
import { requireSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminInquiriesPage() {
  const user = await requireSession();
  return <InquiryBoard role={user.role} />;
}

