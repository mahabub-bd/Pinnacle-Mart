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
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">Service</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">{service.title}</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">{service.tagline}</p>
          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[0.9rem] [&>span+span]:before:h-1 [&>span+span]:before:w-1 [&>span+span]:before:flex-none [&>span+span]:before:rounded-full [&>span+span]:before:bg-line-strong [&>span+span]:before:content-['']">
            <span>{service.engagement ?? 'Scoped per project'}</span>
            {service.startingAt ? <span>{service.startingAt}</span> : null}
            <span>Updated {formatDate(service.updatedAt)}</span>
          </p>
        </div>
      </header>

      <div className="container detail">
        <div className="max-w-[62ch]">
          <Markdown content={service.description} />

          {service.features.length > 0 ? (
            <>
              <h2 style={{ fontSize: '1.375rem', marginTop: '2.5rem', letterSpacing: '-0.02em' }}>
                What you get
              </h2>
              <ul className="mt-6 grid gap-[0.7rem] [&_li]:flex [&_li]:items-start [&_li]:gap-[0.6rem] [&_li]:border-b [&_li]:border-line [&_li]:pb-[0.7rem] [&_li]:text-[0.9375rem] [&_li]:text-fg-2 [&_svg]:mt-1 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:flex-none [&_svg]:text-accent">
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

        <aside className="grid content-start gap-6 border-t border-line pt-[1.25rem]">
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Typical engagement</span>
            <span className="text-[0.9375rem] text-fg">{service.engagement ?? 'Scoped per project'}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">Investment</span>
            <span className="text-[0.9375rem] text-fg">{service.startingAt ?? 'Fixed price after discovery'}</span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">First step</span>
            <span className="text-[0.9375rem] text-fg">A 30-minute call, then a written scope.</span>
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
                <article key={project.id} className="grid gap-7 border-t border-line py-[clamp(2.5rem,5vw,4rem)] first-of-type:border-t-0 first-of-type:pt-0" style={{ borderTop: '1px solid var(--line)', paddingTop: '2rem' }}>
                  <div className="group relative block overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
                    <ProjectVisual project={project} />
                  </div>
                  <div className="flex max-w-[46ch] flex-col gap-[0.85rem]">
                    <p className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&_span+span]:before:mr-2 [&_span+span]:before:content-['/'] [&_span+span]:before:text-line-strong">
                      <span>{project.industry}</span>
                      <span>{project.year}</span>
                    </p>
                    <h3 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.08] tracking-[-0.03em] [&_a:hover]:text-accent">
                      <Link href={`/work/${project.slug}`}>{project.title}</Link>
                    </h3>
                    <p className="max-w-[50ch] text-[0.9375rem] text-fg-2">{project.summary}</p>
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
            <ul className="border-t border-line">
              {others.map((item) => (
                <li key={item.id}>
                  <Link href={`/services/${item.slug}`} className="group grid grid-cols-[2.25rem_1fr_2rem] items-center gap-4 border-b border-line px-2 py-[1.4rem] transition-[background-color,padding-left] hover:bg-surface hover:pl-[0.85rem] min-[760px]:grid-cols-[2.75rem_minmax(0,1fr)_auto_2rem] min-[760px]:gap-6 min-[760px]:px-3 min-[760px]:py-[1.6rem]">
                    <span className="flex min-w-0 flex-col gap-[0.2rem]" style={{ gridColumn: '1 / 3' }}>
                      <span className="text-[1.125rem] font-medium tracking-[-0.015em]">{item.title}</span>
                      <span className="max-w-[54ch] text-sm text-fg-3 min-[760px]:max-w-[64ch]">{item.tagline}</span>
                    </span>
                    <span className="inline-flex justify-end text-fg-3 transition-[color,transform] group-hover:translate-x-[3px] group-hover:text-accent [&_svg]:h-4 [&_svg]:w-4" aria-hidden="true">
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
