import type { Metadata } from 'next';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { livePlatforms } from '@/lib/portfolio';
import type { Project } from '@pinnacle/types';
import { ArrowRight, ArrowUpRight, Check } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';
import { ProjectVisual } from '@/components/project-visual';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Case studies: cold-chain ERP, retail POS and inventory, remittance operations and a diagnostics results portal.',
};

export default async function WorkPage() {
  const projects = await apiGet<Project[]>('/api/projects');

  return (
    <>
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">Work</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">Platforms in daily use.</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">
            Client platforms in production. Each case study covers what the site does, how it was
            built, and where to see it running.
          </p>
        </div>
      </header>

      <section className="section section--flush">
        <div className="container">
          {projects.length === 0 ? (
            <div className="empty-state">
              <h2>No case studies published yet.</h2>
              <p>Add a project in the admin panel to publish it here.</p>
              <Link href="/admin/work" className="btn btn--ghost btn--sm">
                Open admin
              </Link>
            </div>
          ) : (
            projects.map((project, index) => (
              <div key={project.id}>
                <article className={`case grid gap-7 border-t border-line py-[clamp(2.5rem,5vw,4rem)] first-of-type:border-t-0 first-of-type:pt-0 ${index % 2 === 1 ? "case--flip" : ""} min-[900px]:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] min-[900px]:items-center min-[900px]:gap-[clamp(2rem,4vw,4rem)] min-[900px]:[&.case--flip]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] min-[900px]:[&.case--flip_.case__visual]:order-2`}>
                  <div className={`group relative block overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${index % 2 === 1 ? "min-[900px]:order-2" : ""}`}>
                    <ProjectVisual project={project} />
                  </div>
                  <div className="flex max-w-[46ch] flex-col gap-[0.85rem]">
                    <p className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&_span+span]:before:mr-2 [&_span+span]:before:content-['/'] [&_span+span]:before:text-line-strong">
                      <span>{project.client}</span>
                      <span>{project.industry}</span>
                      <span>{project.year}</span>
                    </p>
                    <h2 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.08] tracking-[-0.03em] [&_a:hover]:text-accent" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)' }}>
                      <Link href={`/work/${project.slug}`}>{project.title}</Link>
                    </h2>
                    <p className="max-w-[50ch] text-[0.9375rem] text-fg-2">{project.summary}</p>
                    <ul className="mt-1 grid gap-[0.35rem] [&_li]:flex [&_li]:gap-[0.55rem] [&_li]:text-[13px] [&_li]:leading-[1.5] [&_li]:text-fg-3 [&_svg]:mt-[0.2rem] [&_svg]:h-[0.875rem] [&_svg]:w-[0.875rem] [&_svg]:flex-none [&_svg]:text-accent">
                      {project.highlights.slice(0, 3).map((highlight) => (
                        <li key={highlight}>
                          <Check size={14} />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/work/${project.slug}`}
                      className="text-link"
                      style={{ alignSelf: 'flex-start', marginTop: '0.4rem' }}
                    >
                      Read the case study
                      <ArrowRight size={14} className="arrow" />
                    </Link>
                  </div>
                </article>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="platforms-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Also live</p>
              <h2 className="section-title" id="platforms-title">
                Outside the case studies.
              </h2>
            </div>
            <p className="mono">One more public site</p>
          </div>

          <ul className={`platform-grid ${livePlatforms.length === 1 ? 'platform-grid--single' : ''}`}>
            {livePlatforms.map((platform) => (
              <li className="border-b border-line min-[900px]:border-b-0 min-[900px]:border-r min-[900px]:last:border-r-0" key={platform.url}>
                <a
                  className="group grid h-full content-start gap-[0.55rem] px-2 pb-[1.6rem] pt-6 transition-[background-color,padding-left] hover:bg-surface hover:pl-[0.85rem] min-[900px]:px-6 min-[900px]:pb-[1.9rem] min-[900px]:pt-[1.75rem] min-[900px]:hover:pl-6 [&_.platform__meta_svg]:translate-0 [&_.platform__meta_svg]:transition-transform group-hover:[&_.platform__meta_svg]:translate-x-0.5 group-hover:[&_.platform__meta_svg]:-translate-y-0.5"
                  href={platform.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${platform.name} — visit live site`}
                >
                  <span className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">
                    <span className="inline-flex flex-wrap items-center gap-[0.55rem]">
                      <span>{platform.sector}</span>
                      <span
                        className={`platform__status platform__status--${platform.status.toLowerCase()}`}
                      >
                        {platform.status}
                      </span>
                    </span>
                    <ArrowUpRight size={15} />
                  </span>
                  <span className="text-[1.25rem] font-medium leading-[1.2] tracking-[-0.02em]">{platform.name}</span>
                  <span className="max-w-[46ch] text-sm leading-[1.55] text-fg-2 min-[900px]:max-w-none">{platform.summary}</span>
                  <span className="mt-auto pt-[0.35rem] font-mono text-[10px] uppercase tracking-[0.08em] text-accent">Visit live site</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title="Your operation is probably not that different."
        copy="Different industry, same shape: records in three places, one person who knows how they reconcile. Tell us what yours looks like."
        primary={{ href: '/contact', label: 'Start a conversation' }}
        secondary={{ href: '/services', label: 'How we work' }}
      />
    </>
  );
}



