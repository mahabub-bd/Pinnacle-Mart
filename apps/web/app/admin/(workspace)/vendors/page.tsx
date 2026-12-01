import { VendorsView } from '@/components/admin/vendors-view';
import { PageHeader } from '@/components/admin/page-header';

export const metadata = { title: 'Vendors · Admin' };

export default function AdminVendorsPage() {
  return (
    <section>
      <PageHeader
        title="Vendors"
        description="Manage vendor contacts and review expenses recorded for each vendor."
      />
      <VendorsView />
    </section>
  );
}
