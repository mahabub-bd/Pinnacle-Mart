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
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">{post.category}</p>
          <h1 className="masthead__title">{post.title}</h1>
          <p className="masthead__lede">{post.excerpt}</p>
          <p className="masthead__meta">
            <span>{formatDate(post.publishedAt)}</span>
            <span>{post.readMinutes} min read</span>
            <span>{post.author}</span>
          </p>
        </div>
      </header>

      <div className="container article">
        <div className="article__body">
          <Markdown content={post.content} />
          <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--line)' }}>
            <Link href="/insights" className="text-link">
              <ArrowLeft size={14} />
              All insights
            </Link>
          </div>
        </div>

        <aside className="article__aside">
          <div className="fact">
            <span className="fact__label">Written by</span>
            <span className="fact__value">{post.author}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Published</span>
            <span className="fact__value">{formatDate(post.publishedAt)}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Topic</span>
            <span className="fact__value">{post.category}</span>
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
            <ul className="post-list">
              {more.map((item) => (
                <li key={item.id}>
                  <Link href={`/insights/${item.slug}`} className="post-row">
                    <span className="post-row__meta">
                      <span>{item.category}</span>
                      <span>{formatDate(item.publishedAt)}</span>
                    </span>
                    <span className="post-row__title">{item.title}</span>
                    <span className="post-row__time">{item.readMinutes} min read</span>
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
