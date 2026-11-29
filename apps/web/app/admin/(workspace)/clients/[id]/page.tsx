import { ClientDetails } from '@/components/admin/client-details';

export const metadata = { title: 'Client details · Admin' };

export default async function AdminClientDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientDetails id={id} />;
}
