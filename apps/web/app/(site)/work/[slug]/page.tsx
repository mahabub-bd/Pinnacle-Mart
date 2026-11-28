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
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">
            {project.industry} · {project.year}
          </p>
          <h1 className="masthead__title">{project.title}</h1>
          <p className="masthead__lede">{project.summary}</p>
          <p className="masthead__meta">
            <span>{project.client}</span>
            <span>{project.industry}</span>
            <span>{project.year}</span>
          </p>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
        <div className="case__visual" style={{ borderRadius: 'var(--radius-lg)' }}>
          <ProjectVisual project={project} />
        </div>
      </div>

      <div className="container detail">
        <div className="detail__body">
          {project.highlights.length > 0 ? (
            <ul className="case__highlights" style={{ marginBottom: '2rem' }}>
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

        <aside className="detail__aside">
          <div className="fact">
            <span className="fact__label">Client</span>
            <span className="fact__value">{project.client}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Sector</span>
            <span className="fact__value">{project.industry}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Shipped</span>
            <span className="fact__value">{project.year}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Stack</span>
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
