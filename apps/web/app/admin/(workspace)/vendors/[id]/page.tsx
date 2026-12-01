import Link from 'next/link';
import { ArrowLeft } from '@/components/icons';
import { PageHeader } from '@/components/admin/page-header';
import { VendorLedgerView } from '@/components/admin/vendor-ledger-view';

export const metadata = { title: 'Vendor ledger · Admin' };

export default async function AdminVendorLedgerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <section>
      <PageHeader
        title="Vendor ledger"
        description="Review this vendor’s expense transactions and totals."
        actions={
          <Link href="/admin/vendors" className="btn btn--quiet btn--sm">
            <ArrowLeft size={14} />
            Vendor list
          </Link>
        }
      />
      <VendorLedgerView initialVendorId={id} />
    </section>
  );
}
