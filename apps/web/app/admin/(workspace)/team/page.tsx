'use client';

import { formatDate } from '@/lib/format';
import type { TeamMember } from '@pinnacle/types';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminTeamPage() {
  return (
    <ResourceManager
      resource="team"
      title="Team"
      subtitle="The people shown on the about page. Monograms are generated from the name — no photo uploads required."
      singular="Team member"
      createLabel="Add team member"
      emptyTitle="No team members yet."
      emptyCopy="Add the people who will be introduced on the about page."
      searchKeys={['name', 'role', 'bio']}
      defaults={{
        name: '',
        role: '',
        bio: '',
        focus: [],
        email: '',
        linkedin: '',
        order: 0,
        published: true,
      }}
      columns={[
        {
          key: 'name',
          label: 'Person',
          render: (row) => <Cell title={row.name} sub={row.role} />,
        },
        {
          key: 'focus',
          label: 'Focus',
          render: (row) => <span className="table__sub">{(row.focus ?? []).join(' · ') || '—'}</span>,
        },
        {
          key: 'email',
          label: 'Email',
          render: (row) => <span className="table__mono">{row.email ?? '—'}</span>,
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
        { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'Nusrat Jahan' },
        { name: 'role', label: 'Role', type: 'text', required: true, placeholder: 'Engineering lead' },
        { name: 'bio', label: 'Short bio', type: 'textarea', required: true, rows: 4, full: true, help: 'Two sentences in the studio voice, not a LinkedIn summary.' },
        { name: 'focus', label: 'Focus areas', type: 'tags', full: true, help: 'Comma separated.' },
        { name: 'email', label: 'Email', type: 'text', placeholder: 'nusrat@pinnaclemart.com' },
        { name: 'linkedin', label: 'LinkedIn URL', type: 'text', placeholder: 'https://www.linkedin.com/in/…' },
        { name: 'order', label: 'Sort order', type: 'number', min: 0 },
        { name: 'published', label: 'Published', type: 'switch', help: 'Show on the about page' },
      ]}
    />
  );
}

