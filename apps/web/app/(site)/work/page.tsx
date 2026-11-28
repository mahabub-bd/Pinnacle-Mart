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
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">Work</p>
          <h1 className="masthead__title">Platforms in daily use.</h1>
          <p className="masthead__lede">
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
                <article className={`case ${index % 2 === 1 ? 'case--flip' : ''}`}>
                  <div className="case__visual">
                    <ProjectVisual project={project} />
                  </div>
                  <div className="case__body">
                    <p className="case__meta">
                      <span>{project.client}</span>
                      <span>{project.industry}</span>
                      <span>{project.year}</span>
                    </p>
                    <h2 className="case__title" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)' }}>
                      <Link href={`/work/${project.slug}`}>{project.title}</Link>
                    </h2>
                    <p className="case__summary">{project.summary}</p>
                    <ul className="case__highlights">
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
              <li className="platform" key={platform.url}>
                <a
                  className="platform__link"
                  href={platform.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${platform.name} — visit live site`}
                >
                  <span className="platform__meta">
                    <span className="platform__meta-left">
                      <span>{platform.sector}</span>
                      <span
                        className={`platform__status platform__status--${platform.status.toLowerCase()}`}
                      >
                        {platform.status}
                      </span>
                    </span>
                    <ArrowUpRight size={15} />
                  </span>
                  <span className="platform__name">{platform.name}</span>
                  <span className="platform__summary">{platform.summary}</span>
                  <span className="platform__visit">Visit live site</span>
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



