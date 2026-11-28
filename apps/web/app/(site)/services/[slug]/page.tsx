import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiGet } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Project, Service } from '@pinnacle/types';
import { ArrowRight, Check } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';
import { Markdown } from '@/components/markdown';
import { ProjectVisual } from '@/components/project-visual';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

async function loadService(slug: string): Promise<Service> {
  try {
    return await apiGet<Service>(`/api/services/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  try {
    const service = await loadService(slug);
    return { title: service.title, description: service.tagline };
  } catch {
    return { title: 'Service' };
  }
}

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;
  const [service, services, projects] = await Promise.all([
    loadService(slug),
    apiGet<Service[]>('/api/services'),
    apiGet<Project[]>('/api/projects'),
  ]);

  const others = services.filter((item) => item.slug !== service.slug).slice(0, 4);
  const related = projects.slice(0, 2);

  return (
    <>
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">Service</p>
          <h1 className="masthead__title">{service.title}</h1>
          <p className="masthead__lede">{service.tagline}</p>
          <p className="masthead__meta">
            <span>{service.engagement ?? 'Scoped per project'}</span>
            {service.startingAt ? <span>{service.startingAt}</span> : null}
            <span>Updated {formatDate(service.updatedAt)}</span>
          </p>
        </div>
      </header>

      <div className="container detail">
        <div className="detail__body">
          <Markdown content={service.description} />

          {service.features.length > 0 ? (
            <>
              <h2 style={{ fontSize: '1.375rem', marginTop: '2.5rem', letterSpacing: '-0.02em' }}>
                What you get
              </h2>
              <ul className="feature-list">
                {service.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <aside className="detail__aside">
          <div className="fact">
            <span className="fact__label">Typical engagement</span>
            <span className="fact__value">{service.engagement ?? 'Scoped per project'}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Investment</span>
            <span className="fact__value">{service.startingAt ?? 'Fixed price after discovery'}</span>
          </div>
          <div className="fact">
            <span className="fact__label">First step</span>
            <span className="fact__value">A 30-minute call, then a written scope.</span>
          </div>
          <Link href="/contact" className="btn btn--primary btn--block">
            Discuss this service
            <ArrowRight size={16} className="arrow" />
          </Link>
          <p className="mono" style={{ lineHeight: 1.6 }}>
            No obligation. If we are not the right fit we will say so and suggest who is.
          </p>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="section" aria-labelledby="related-work">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Related work</p>
                <h2 className="section-title" id="related-work">
                  Where this shows up in practice.
                </h2>
              </div>
              <Link href="/work" className="text-link">
                All case studies
                <ArrowRight size={14} className="arrow" />
              </Link>
            </div>
            <div style={{ display: 'grid', gap: '2rem' }}>
              {related.map((project) => (
                <article key={project.id} className="case" style={{ borderTop: '1px solid var(--line)', paddingTop: '2rem' }}>
                  <div className="case__visual">
                    <ProjectVisual project={project} />
                  </div>
                  <div className="case__body">
                    <p className="case__meta">
                      <span>{project.industry}</span>
                      <span>{project.year}</span>
                    </p>
                    <h3 className="case__title">
                      <Link href={`/work/${project.slug}`}>{project.title}</Link>
                    </h3>
                    <p className="case__summary">{project.summary}</p>
                    <Link href={`/work/${project.slug}`} className="text-link" style={{ alignSelf: 'flex-start' }}>
                      Read the case study
                      <ArrowRight size={14} className="arrow" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="section" aria-labelledby="other-services">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Also</p>
                <h2 className="section-title" id="other-services">
                  Other services.
                </h2>
              </div>
            </div>
            <ul className="service-list">
              {others.map((item) => (
                <li key={item.id}>
                  <Link href={`/services/${item.slug}`} className="service-row">
                    <span className="service-row__body" style={{ gridColumn: '1 / 3' }}>
                      <span className="service-row__title">{item.title}</span>
                      <span className="service-row__tagline">{item.tagline}</span>
                    </span>
                    <span className="service-row__arrow" aria-hidden="true">
                      <ArrowRight />
                    </span>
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
