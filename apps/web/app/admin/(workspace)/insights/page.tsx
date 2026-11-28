'use client';

import { formatDate } from '@/lib/format';
import type { Post } from '@pinnacle/types';
import { Cell, PublishBadge } from '@/components/admin/bits';
import { ResourceManager } from '@/components/admin/resource-manager';

export default function AdminInsightsPage() {
  return (
    <ResourceManager
      resource="posts"
      title="Insights"
      subtitle="Articles published at /insights. Drafts stay in this panel until you publish them."
      singular="Article"
      createLabel="New article"
      emptyTitle="No articles yet."
      emptyCopy="Write the first insight. Markdown headings, lists, quotes and code fences are supported."
      searchKeys={['title', 'category', 'author', 'excerpt']}
      wide
      defaults={{
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        category: 'Engineering',
        author: 'Pinnacle Mart',
        readMinutes: 5,
        published: false,
        publishedAt: '',
      }}
      columns={[
        {
          key: 'title',
          label: 'Article',
          render: (row) => <Cell title={row.title} sub={row.excerpt} />,
        },
        { key: 'category', label: 'Topic', render: (row) => <span className="table__sub">{row.category}</span> },
        { key: 'author', label: 'Author', render: (row) => <span className="table__sub">{row.author}</span> },
        {
          key: 'publishedAt',
          label: 'Published',
          render: (row) => <span className="table__mono">{formatDate(row.publishedAt)}</span>,
        },
        {
          key: 'published',
          label: 'Status',
          render: (row) => <PublishBadge published={row.published} />,
        },
        { key: 'readMinutes', label: 'Read', render: (row) => <span className="table__mono">{row.readMinutes} min</span> },
      ]}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, full: true, placeholder: 'Why your ERP replacement keeps slipping' },
        { name: 'slug', label: 'Slug', type: 'text', placeholder: 'erp-replacement-slipping' },
        { name: 'category', label: 'Topic', type: 'select', options: [
          { value: 'Engineering', label: 'Engineering' },
          { value: 'Delivery', label: 'Delivery' },
          { value: 'Architecture', label: 'Architecture' },
          { value: 'Process', label: 'Process' },
          { value: 'Data', label: 'Data' },
        ] },
        { name: 'author', label: 'Author', type: 'text', placeholder: 'Arif Hossain' },
        { name: 'readMinutes', label: 'Read time (minutes)', type: 'number', min: 1, max: 90 },
        { name: 'publishedAt', label: 'Publish date', type: 'date', help: 'Leave blank to date it when you publish.' },
        { name: 'excerpt', label: 'Excerpt', type: 'textarea', required: true, rows: 3, full: true, help: 'One or two sentences for the index and search results.' },
        { name: 'content', label: 'Article', type: 'textarea', required: true, rows: 16, full: true, help: 'Markdown: ## headings, - lists, > quotes, ``` code fences, **bold**.' },
        { name: 'published', label: 'Published', type: 'switch', help: 'Make this article live on the website' },
      ]}
    />
  );
}

