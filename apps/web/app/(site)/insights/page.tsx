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
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">Insights</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">Notes from the build.</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">
            What we learn replacing spreadsheets, migrating data and keeping systems alive after
            launch. Written by the people doing the work — no content calendar.
          </p>
          {categories.length > 0 ? (
            <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[0.9rem] [&>span+span]:before:h-1 [&>span+span]:before:w-1 [&>span+span]:before:flex-none [&>span+span]:before:rounded-full [&>span+span]:before:bg-line-strong [&>span+span]:before:content-['']">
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
            <ul className="border-t border-line">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={`/insights/${post.slug}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-[0.35rem] border-b border-line px-2 py-[1.35rem] transition-[background-color,padding-left] hover:bg-surface hover:pl-[0.85rem] min-[760px]:grid-cols-[12rem_minmax(0,1fr)_auto] min-[760px]:items-center min-[760px]:px-3 min-[760px]:py-[1.5rem]">
                    <span className="col-span-full flex flex-wrap gap-2 font-mono min-[760px]:col-auto min-[760px]:flex-col min-[760px]:gap-[0.15rem] text-[10px] uppercase tracking-[0.08em] text-fg-3 [&_span+span]:before:mr-2 [&_span+span]:before:content-['/'] [&_span+span]:before:text-line-strong">
                      <span>{post.category}</span>
                      <span>{formatDate(post.publishedAt)}</span>
                    </span>
                    <span>
                      <span className="text-[clamp(1.0625rem,1.7vw,1.25rem)] font-medium leading-[1.35] tracking-[-0.015em]">{post.title}</span>
                      <span
                        className="muted"
                        style={{ display: 'block', fontSize: '0.875rem', marginTop: '0.35rem', maxWidth: '62ch' }}
                      >
                        {post.excerpt}
                      </span>
                    </span>
                    <span className="whitespace-nowrap font-mono text-[11px] text-fg-3">{post.readMinutes} min read</span>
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
