import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiGet } from '@/lib/api';
import type { Project } from '@pinnacle/types';
import { ArrowLeft, ArrowRight } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';
import { Markdown } from '@/components/markdown';
import { ProjectVisual } from '@/components/project-visual';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

async function loadProject(slug: string): Promise<Project> {
  try {
    return await apiGet<Project>(`/api/projects/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await loadProject(slug);
    return { title: project.title, description: project.summary };
  } catch {
    return { title: 'Case study' };
  }
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([loadProject(slug), apiGet<Project[]>('/api/projects')]);
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(index + 1) % Math.max(projects.length, 1)];

  return (
    <>
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">
            {project.industry} · {project.year}
          </p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">{project.title}</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">{project.summary}</p>
          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[0.9rem] [&>span+span]:before:h-1 [&>span+span]:before:w-1 [&>span+span]:before:flex-none [&>span+span]:before:rounded-full [&>span+span]:before:bg-line-strong [&>span+span]:before:content-['']">
            <span>{project.client}</span>
            <span>{project.industry}</span>
            <span>{project.year}</span>
          </p>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
        <div className="group relative block overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" style={{ borderRadius: 'var(--radius-lg)' }}>
          <ProjectVisual project={project} />
        </div>
      </div>

      <div className="container detail">
        <div className="max-w-[62ch]">
          {project.highlights.length > 0 ? (
            <ul className="mt-1 grid gap-[0.35rem] [&_li]:flex [&_li]:gap-[0.55rem] [&_li]:text-[13px] [&_li]:leading-[1.5] [&_li]:text-fg-3 [&_svg]:mt-[0.2rem] [&_svg]:h-[0.875rem] [&_svg]:w-[0.875rem] [&_svg]:flex-none [&_svg]:text-accent" style={{ marginBottom: '2rem' }}>
              {project.highlights.map((highlight) => (
                <li key={highlight} style={{ fontSize: '0.9375rem', color: 'var(--fg-2)' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 6,
                      height: 6,
                      background: 'var(--accent)',
                      borderRadius: '50%',
                      flex: 'none',
                      marginTop: '0.5rem',
                    }}
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          ) : null}

          <section aria-labelledby="challenge">
            <h2 id="challenge" style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}>
              The problem
            </h2>
            <div style={{ marginTop: '1rem' }}>
              <Markdown content={project.challenge} />
            </div>
          </section>

          <section aria-labelledby="approach" style={{ marginTop: '2.5rem' }}>
            <h2 id="approach" style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}>
              What we built
            </h2>
            <div style={{ marginTop: '1rem' }}>
              <Markdown content={project.approach} />
            </div>
          </section>

          <section aria-labelledby="outcome" style={{ marginTop: '2.5rem' }}>
            <h2 id="outcome" style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}>
              What changed
            </h2>
            <div style={{ marginTop: '1rem' }}>
              <Markdown content={project.outcome} />
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-6 border-t border-line pt-[1.25rem]">
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Client</span>
            <span className="text-[0.9375rem] text-fg">{project.client}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Sector</span>
            <span className="text-[0.9375rem] text-fg">{project.industry}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Shipped</span>
            <span className="text-[0.9375rem] text-fg">{project.year}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Stack</span>
            <div className="tag-list" style={{ marginTop: '0.4rem' }}>
              {project.stack.map((item) => (
                <span className="tag" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>
          <Link href="/contact" className="btn btn--primary btn--block">
            Discuss a similar project
            <ArrowRight size={16} className="arrow" />
          </Link>
        </aside>
      </div>

      {next && next.slug !== project.slug ? (
        <section className="section section--tight">
          <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link href="/work" className="text-link">
              <ArrowLeft size={14} />
              All case studies
            </Link>
            <Link href={`/work/${next.slug}`} className="text-link">
              Next: {next.client}
              <ArrowRight size={14} className="arrow" />
            </Link>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
