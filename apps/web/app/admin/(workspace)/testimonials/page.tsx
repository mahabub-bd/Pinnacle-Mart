'use client';

import type { Testimonial } from '@pinnacle/types';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminTestimonialsPage() {
  return (
    <ResourceManager
      resource="testimonials"
      title="Testimonials"
      subtitle="Client quotes used on the home page and the about page. The first quote appears at full size."
      singular="Testimonial"
      createLabel="New testimonial"
      emptyTitle="No testimonials yet."
      emptyCopy="Add a client quote once a project has been in production long enough to have an opinion."
      searchKeys={['author', 'company', 'role', 'quote']}
      wide
      defaults={{
        quote: '',
        author: '',
        role: '',
        company: '',
        rating: 5,
        order: 0,
        published: true,
      }}
      columns={[
        {
          key: 'quote',
          label: 'Quote',
          render: (row) => (
            <Cell
              title={row.quote.length > 110 ? `${row.quote.slice(0, 110)}…` : row.quote}
              sub={`${row.author} · ${row.company}`}
            />
          ),
        },
        { key: 'role', label: 'Role', render: (row) => <span className="table__sub">{row.role}</span> },
        {
          key: 'rating',
          label: 'Rating',
          render: (row) => <span className="table__mono">{row.rating}/5</span>,
        },
        {
          key: 'published',
          label: 'Status',
          render: (row) => <PublishBadge published={row.published} />,
        },
        { key: 'order', label: 'Order', render: (row) => <span className="table__mono">{row.order}</span> },
      ]}
      fields={[
        { name: 'quote', label: 'Quote', type: 'textarea', required: true, rows: 4, full: true, help: 'Use their words. A specific detail reads more believable than praise.' },
        { name: 'author', label: 'Author', type: 'text', required: true, placeholder: 'Rezaul Karim' },
        { name: 'role', label: 'Role', type: 'text', required: true, placeholder: 'Chief operating officer' },
        { name: 'company', label: 'Company', type: 'text', required: true, placeholder: 'Northline Cold Chain' },
        { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5 },
        { name: 'order', label: 'Sort order', type: 'number', min: 0 },
        { name: 'published', label: 'Published', type: 'switch', help: 'Show this quote on the website' },
      ]}
    />
  );
}

