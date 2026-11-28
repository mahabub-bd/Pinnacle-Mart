'use client';

import { formatDate } from '@/lib/format';
import type { Service } from '@pinnacle/types';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminServicesPage() {
  return (
    <ResourceManager
      resource="services"
      title="Services"
      subtitle="Every offer shown on the home page, the services index and the footer. Each one gets a detail page at /services/:slug."
      singular="Service"
      createLabel="New service"
      emptyTitle="No services yet."
      emptyCopy="Add the first service to populate the home page, the services index and the footer."
      searchKeys={['title', 'slug', 'tagline']}
      defaults={{
        title: '',
        slug: '',
        tagline: '',
        description: '',
        icon: 'code',
        features: [],
        engagement: '',
        startingAt: '',
        order: 0,
        published: true,
      }}
      columns={[
        {
          key: 'title',
          label: 'Service',
          render: (row) => <Cell title={row.title} sub={row.tagline} />,
        },
        { key: 'engagement', label: 'Engagement', render: (row) => <span className="table__mono">{row.engagement ?? '—'}</span> },
        {
          key: 'features',
          label: 'Features',
          render: (row) => <span className="table__mono">{(row.features ?? []).length}</span>,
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
        { key: 'order', label: 'Order', render: (row) => <span className="table__mono">{row.order}</span> },
      ]}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, placeholder: 'Custom software' },
        { name: 'slug', label: 'Slug', type: 'text', placeholder: 'custom-software', help: 'Leave blank to generate from the title.' },
        { name: 'tagline', label: 'Tagline', type: 'text', required: true, full: true, placeholder: 'One sentence that explains the outcome.' },
        { name: 'description', label: 'Description', type: 'textarea', required: true, rows: 8, full: true, help: 'Plain text. Blank lines create paragraphs; **bold**, *italic* and `code` are supported.' },
        { name: 'icon', label: 'Icon', type: 'select', options: [
          { value: 'code', label: 'Code brackets' },
          { value: 'layers', label: 'Layers' },
          { value: 'spark', label: 'Connection' },
          { value: 'cloud', label: 'Cloud' },
          { value: 'data', label: 'Database' },
          { value: 'shield', label: 'Shield' },
          { value: 'globe', label: 'Globe' },
          { value: 'mail', label: 'Envelope' },
          { value: 'server', label: 'Server rack' },
        ] },
        { name: 'engagement', label: 'Typical engagement', type: 'text', placeholder: '6–16 weeks' },
        { name: 'startingAt', label: 'Starting at', type: 'text', placeholder: 'From $6,500' },
        { name: 'order', label: 'Sort order', type: 'number', min: 0, help: 'Lower numbers appear first.' },
        { name: 'features', label: 'What you get', type: 'tags', full: true, help: 'Separate each item with a comma.' },
        { name: 'published', label: 'Published', type: 'switch', help: 'Show this service on the website' },
      ]}
    />
  );
}

