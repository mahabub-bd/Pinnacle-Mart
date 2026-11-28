import type { Metadata } from 'next';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Post } from '@pinnacle/types';
import { ArrowRight } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Insights',
  description:
    'Notes on delivery, PostgreSQL, integrations and the unglamorous parts of shipping software that businesses actually run.',
};

export default async function InsightsPage() {
  const posts = await apiGet<Post[]>('/api/posts');
  const categories = Array.from(new Set(posts.map((post) => post.category)));

  return (
    <>
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">Insights</p>
          <h1 className="masthead__title">Notes from the build.</h1>
          <p className="masthead__lede">
            What we learn replacing spreadsheets, migrating data and keeping systems alive after
            launch. Written by the people doing the work — no content calendar.
          </p>
          {categories.length > 0 ? (
            <p className="masthead__meta">
              {categories.map((category) => (
                <span key={category}>{category}</span>
              ))}
            </p>
          ) : null}
        </div>
      </header>

      <section className="section section--flush">
        <div className="container">
          {posts.length === 0 ? (
            <div className="empty-state">
              <h2>No articles published yet.</h2>
              <p>Draft something in the admin panel and publish it when it reads well.</p>
              <Link href="/admin/insights" className="btn btn--ghost btn--sm">
                Open admin
              </Link>
            </div>
          ) : (
            <ul className="post-list">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={`/insights/${post.slug}`} className="post-row">
                    <span className="post-row__meta">
                      <span>{post.category}</span>
                      <span>{formatDate(post.publishedAt)}</span>
                    </span>
                    <span>
                      <span className="post-row__title">{post.title}</span>
                      <span
                        className="muted"
                        style={{ display: 'block', fontSize: '0.875rem', marginTop: '0.35rem', maxWidth: '62ch' }}
                      >
                        {post.excerpt}
                      </span>
                    </span>
                    <span className="post-row__time">{post.readMinutes} min read</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <CtaBand
        title="Have a problem worth writing about?"
        copy="Most of these notes started as an argument on a project. Bring us yours."
        primary={{ href: '/contact', label: 'Start a project' }}
        secondary={{ href: '/work', label: 'See the work' }}
      />
    </>
  );
}
