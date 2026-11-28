'use client';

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
      searchKeys={['name', 'sector', 'note']}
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
          render: (row) => <Cell title={row.name} sub={row.sector} />,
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
