import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiGet } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Post } from '@pinnacle/types';
import { ArrowLeft, ArrowRight } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';
import { Markdown } from '@/components/markdown';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

async function loadPost(slug: string): Promise<Post> {
  try {
    return await apiGet<Post>(`/api/posts/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await loadPost(slug);
    return { title: post.title, description: post.excerpt };
  } catch {
    return { title: 'Insight' };
  }
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([loadPost(slug), apiGet<Post[]>('/api/posts')]);
  const more = posts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <>
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">{post.category}</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">{post.title}</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">{post.excerpt}</p>
          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[0.9rem] [&>span+span]:before:h-1 [&>span+span]:before:w-1 [&>span+span]:before:flex-none [&>span+span]:before:rounded-full [&>span+span]:before:bg-line-strong [&>span+span]:before:content-['']">
            <span>{formatDate(post.publishedAt)}</span>
            <span>{post.readMinutes} min read</span>
            <span>{post.author}</span>
          </p>
        </div>
      </header>

      <div className="container article">
        <div className="min-w-0">
          <Markdown content={post.content} />
          <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--line)' }}>
            <Link href="/insights" className="text-link">
              <ArrowLeft size={14} />
              All insights
            </Link>
          </div>
        </div>

        <aside className="grid content-start gap-6 border-t border-line pt-[1.25rem]">
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Written by</span>
            <span className="text-[0.9375rem] text-fg">{post.author}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Published</span>
            <span className="text-[0.9375rem] text-fg">{formatDate(post.publishedAt)}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Topic</span>
            <span className="text-[0.9375rem] text-fg">{post.category}</span>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--fg-3)', lineHeight: 1.55 }}>
            Working on something this article touches? A short description is enough to start.
          </p>
          <Link href="/contact" className="btn btn--primary btn--block">
            Talk to us
            <ArrowRight size={16} className="arrow" />
          </Link>
        </aside>
      </div>

      {more.length > 0 ? (
        <section className="section" aria-labelledby="more-insights">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2 className="section-title" id="more-insights">
                  More from the build.
                </h2>
              </div>
            </div>
            <ul className="border-t border-line">
              {more.map((item) => (
                <li key={item.id}>
                  <Link href={`/insights/${item.slug}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-[0.35rem] border-b border-line px-2 py-[1.35rem] transition-[background-color,padding-left] hover:bg-surface hover:pl-[0.85rem] min-[760px]:grid-cols-[12rem_minmax(0,1fr)_auto] min-[760px]:items-center min-[760px]:px-3 min-[760px]:py-[1.5rem]">
                    <span className="col-span-full flex flex-wrap gap-2 font-mono min-[760px]:col-auto min-[760px]:flex-col min-[760px]:gap-[0.15rem] text-[10px] uppercase tracking-[0.08em] text-fg-3 [&_span+span]:before:mr-2 [&_span+span]:before:content-['/'] [&_span+span]:before:text-line-strong">
                      <span>{item.category}</span>
                      <span>{formatDate(item.publishedAt)}</span>
                    </span>
                    <span className="text-[clamp(1.0625rem,1.7vw,1.25rem)] font-medium leading-[1.35] tracking-[-0.015em]">{item.title}</span>
                    <span className="whitespace-nowrap font-mono text-[11px] text-fg-3">{item.readMinutes} min read</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
