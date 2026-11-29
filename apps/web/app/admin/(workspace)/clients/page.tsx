'use client';

import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminClientsPage() {
  return (
    <ResourceManager
      resource="clients"
      title="Clients"
      subtitle="The client band on the home page and the strip on the about page. Logos are optional image URLs; without one, the client name is set as a wordmark."
      singular="Client"
      createLabel="Add client"
      emptyTitle="No clients yet."
      emptyCopy="Add the companies you build for; they appear on the home and about pages."
      searchKeys={['name', 'sector', 'note', 'email', 'phone', 'address']}
      wide
      defaults={{
        name: '',
        sector: '',
        note: '',
        linkUrl: '',
        logoUrl: '',
        order: 0,
        published: true,
      }}
      columns={[
        {
          key: 'name',
          label: 'Client',
          render: (row) => (
            <Cell
              title={
                <Link href={`/admin/clients/${row.id}`} className="text-link">
                  {row.name}
                </Link>
              }
              sub={row.sector}
            />
          ),
        },
        {
          key: 'email',
          label: 'Email',
          render: (row) => row.email ? <a href={`mailto:${row.email}`}>{row.email}</a> : '—',
        },
        {
          key: 'phone',
          label: 'Phone',
          render: (row) => row.phone ? <a href={`tel:${row.phone}`}>{row.phone}</a> : '—',
        },
        {
          key: 'linkUrl',
          label: 'Link',
          render: (row) => <span className="table__mono">{row.linkUrl ?? '—'}</span>,
        },
        {
          key: 'logoUrl',
          label: 'Logo',
          render: (row) =>
            row.logoUrl ? (
              <span className="badge badge--live">Image</span>
            ) : (
              <span className="table__mono">Wordmark</span>
            ),
        },
        {
          key: 'published',
          label: 'Status',
          render: (row) => <PublishBadge published={row.published} />,
        },
        {
          key: 'updatedAt',
          label: 'Updated',
          render: (row) => <span className="table__mono">{formatDate(row.updatedAt)}</span>,
        },
        {
          key: 'order',
          label: 'Order',
          render: (row) => <span className="table__mono">{row.order}</span>,
        },
      ]}
      fields={[
        {
          name: 'name',
          label: 'Client name',
          type: 'text',
          required: true,
          placeholder: 'German Butcher',
        },
        {
          name: 'sector',
          label: 'Sector',
          type: 'text',
          required: true,
          placeholder: 'Food & retail',
        },
        {
          name: 'note',
          label: 'What we built',
          type: 'textarea',
          required: true,
          rows: 3,
          full: true,
          help: 'One sentence, shown under the client name.',
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'billing@example.com',
        },
        {
          name: 'phone',
          label: 'Phone number',
          type: 'text',
          placeholder: '+880 1700-000000',
        },
        {
          name: 'address',
          label: 'Address',
          type: 'textarea',
          rows: 2,
          full: true,
        },
        {
          name: 'linkUrl',
          label: 'Link',
          type: 'text',
          full: true,
          placeholder: '/work/german-butcher or https://…',
          help: 'A case study path or a full URL. Leave blank for no link.',
        },
        {
          name: 'logoUrl',
          label: 'Logo',
          type: 'image',
          full: true,
          placeholder: 'https://…/logo.svg',
          help: 'Upload a file or paste a public SVG/PNG/WebP URL. Leave blank to use the name as a wordmark.',
        },
        { name: 'order', label: 'Sort order', type: 'number', min: 0 },
        {
          name: 'published',
          label: 'Published',
          type: 'switch',
          help: 'Show this client on the website',
        },
      ]}
    />
  );
}
