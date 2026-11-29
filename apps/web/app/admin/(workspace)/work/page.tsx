'use client';

import { formatDate } from '@/lib/format';
import type { Project } from '@pinnacle/types';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminWorkPage() {
  return (
    <ResourceManager
      resource="projects"
      title="Case studies"
      subtitle="Long-form project stories. Featured studies appear on the home page; all published studies appear at /work."
      singular="Case study"
      createLabel="New case study"
      emptyTitle="No case studies yet."
      emptyCopy="Document a project to show it on the work index and home page."
      searchKeys={['title', 'client', 'industry', 'summary']}
      wide
      defaults={{
        title: '',
        slug: '',
        client: '',
        industry: '',
        year: new Date().getFullYear(),
        summary: '',
        challenge: '',
        approach: '',
        outcome: '',
        highlights: [],
        stack: [],
        palette: 'emerald',
        imageUrl: '',
        featured: false,
        published: true,
        order: 0,
      }}
      columns={[
        {
          key: 'title',
          label: 'Project',
          render: (row) => (
            <Cell title={row.title} sub={`${row.client} · ${row.year}`} />
          ),
        },
        { key: 'industry', label: 'Sector', render: (row) => <span className="table__sub">{row.industry}</span> },
        {
          key: 'featured',
          label: 'Home page',
          render: (row) =>
            row.featured ? (
              <span className="badge badge--live">Featured</span>
            ) : (
              <span className="table__mono">—</span>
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
        { key: 'order', label: 'Order', render: (row) => <span className="table__mono">{row.order}</span> },
      ]}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, full: true, placeholder: 'Cold-chain ERP across nine depots' },
        { name: 'slug', label: 'Slug', type: 'text', placeholder: 'northline-cold-chain' },
        { name: 'client', label: 'Client', type: 'text', required: true, placeholder: 'Northline Cold Chain' },
        { name: 'industry', label: 'Sector', type: 'text', required: true, placeholder: 'Logistics' },
        { name: 'year', label: 'Year', type: 'number', required: true, min: 2000, max: 2100 },
        { name: 'summary', label: 'Summary', type: 'textarea', required: true, rows: 3, full: true, help: 'One or two sentences used on cards and in search results.' },
        { name: 'challenge', label: 'The problem', type: 'textarea', required: true, rows: 6, full: true },
        { name: 'approach', label: 'What we built', type: 'textarea', required: true, rows: 6, full: true },
        { name: 'outcome', label: 'What changed', type: 'textarea', required: true, rows: 6, full: true },
        { name: 'highlights', label: 'Highlights', type: 'tags', full: true, help: 'Short results, comma separated. Two or three read best.' },
        { name: 'stack', label: 'Stack', type: 'tags', full: true, help: 'Technologies, comma separated.' },
        { name: 'imageUrl', label: 'Cover photo', type: 'image', full: true, help: 'Live photo shown on case-study cards. Leave empty to use the generated schematic cover.' },
        { name: 'palette', label: 'Cover palette', type: 'select', options: [
          { value: 'emerald', label: 'Signal green' },
          { value: 'graphite', label: 'Graphite' },
          { value: 'moss', label: 'Moss' },
          { value: 'signal', label: 'Teal' },
        ] },
        { name: 'order', label: 'Sort order', type: 'number', min: 0 },
        { name: 'featured', label: 'Featured on home page', type: 'switch', help: 'Include in the selected work section' },
        { name: 'published', label: 'Published', type: 'switch', help: 'Show this case study on the website' },
      ]}
    />
  );
}

