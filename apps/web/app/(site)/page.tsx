import Link from 'next/link';

import type { Metadata } from 'next';

import { apiGet } from '@/lib/api';

import { formatDate, numberToWord } from '@/lib/format';

import { getSiteSettings } from '@/lib/content';

import type { Client, Post, Project, Service, Testimonial } from '@pinnacle/types';

import { ArrowRight, Check, Quote } from '@/components/icons';

import { CtaBand } from '@/components/cta-band';

import { ClientsSection } from '@/components/clients-section';
import { TechBand } from '@/components/tech-band';

import { ProjectVisual } from '@/components/project-visual';

import { HeroStack } from '@/components/hero-stack';
import { ServiceGrid } from '@/components/service-grid';



export const dynamic = 'force-dynamic';



export const metadata: Metadata = {

  title: 'Software Engineering & IT Consultancy',

  description:

    'Pinnacle Mart designs, builds and runs operational software: internal systems, customer platforms, integrations and cloud infrastructure. Dhaka, since 2016.',

};



const steps = [

  {

    title: 'Shadow the work',

    copy: 'Two weeks inside the operation, watching the tasks the system has to make easier. Scope usually changes here. That is the point.',

    output: 'Discovery note',

  },

  {

    title: 'Draw the contract',

    copy: 'Data model, permissions, definitions and exceptions — written down and reviewed with the people who own the numbers.',

    output: 'Technical spec',

  },

  {

    title: 'Ship in slices',

    copy: 'A clickable build every two weeks. Your team tests with real records before the next slice starts.',

    output: 'Working software',

  },

  {

    title: 'Hand it over',

    copy: 'Runbooks, a walkthrough for whoever maintains it, and a retainer if you want us close by.',

    output: 'Handover pack',

  },

];



function QuoteCard({ item }: { item: Testimonial }) {
  return (
    <div className="quote-side__item">
      <Quote size={18} style={{ color: 'var(--accent)', marginBottom: '0.5rem' }} />
      <p>{item.quote}</p>
      <footer>
        {item.author} · {item.company}
      </footer>
    </div>
  );
}

export default async function HomePage() {

  const [services, projects, posts, testimonials, clients, settings] = await Promise.all([

    apiGet<Service[]>('/api/services'),

    apiGet<Project[]>('/api/projects'),

    apiGet<Post[]>('/api/posts'),

    apiGet<Testimonial[]>('/api/testimonials'),

        apiGet<Client[]>('/api/clients'),
    getSiteSettings(),

  ]);



  const featured = projects.filter((project) => project.featured).slice(0, 2);

  const cases = featured.length > 0 ? featured : projects.slice(0, 2);

  const latestPosts = posts.slice(0, 3);

  const lead = testimonials[0];

  const sideQuotes = testimonials.slice(1, 3);

  const moreQuotes = testimonials.slice(3);



  const jsonLd = {

    '@context': 'https://schema.org',

    '@type': 'Organization',

    name: settings.siteName,

    description: settings.aboutShort,

    email: settings.email,

    telephone: settings.phone,

    foundingDate: String(settings.foundedYear),

    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',

    address: {

      '@type': 'PostalAddress',

      streetAddress: settings.address,

      addressLocality: 'Dhaka',

      addressCountry: 'BD',

    },

    sameAs: [settings.twitter, settings.facebook, settings.linkedin, settings.youtube].filter(Boolean),

  };



  return (

    <>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />



      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__glow" aria-hidden="true" />

        <div className="container hero__inner">
          <div className="hero__topline">
            <p className="hero__tag">
              <span className="hero__dot" aria-hidden="true" />
              Software Engineering &amp; IT Consultancy
            </p>
            <p className="hero__availability">
              <span>Dhaka, Bangladesh</span>
              <span>Est. {settings.foundedYear}</span>
            </p>
          </div>

          <div className="hero__layout">
            <div className="hero__content">
              <h1 id="hero-title" className="hero__title">
                Software that <em>survives</em>
                <span className="hero__title-line">the work it was built for.</span>
              </h1>

              <p className="hero__lede">
                We design, build and run the systems operations teams depend on — internal
                software, customer platforms, integrations, and the infrastructure underneath them.
              </p>

              <div className="hero__actions">
                <Link href="/contact" className="btn btn--primary btn--lg">
                  Start a project
                  <ArrowRight size={17} className="arrow" />
                </Link>
                <Link href="/work" className="btn btn--outline btn--lg">
                  See the work
                </Link>
              </div>

              <dl className="hero__facts">
                <div>
                  <dt>Disciplines</dt>
                  <dd>Software · Platforms · Cloud</dd>
                </div>
                <div>
                  <dt>Engagement</dt>
                  <dd>Discovery, then fortnightly slices</dd>
                </div>
                <div>
                  <dt>Studio</dt>
                  <dd>{settings.location} · remote-friendly</dd>
                </div>
              </dl>
            </div>

            <HeroStack />
          </div>

          <div className="hero__footer">
            <span className="hero__footer-label">How we move</span>
            <ol className="hero__footer-steps">
              <li>Discovery</li>
              <li>Architecture</li>
              <li>Delivery</li>
              <li>Support</li>
            </ol>
            <Link href="#services" className="hero__jump">
              Explore services
              <ArrowRight size={14} className="arrow" />
            </Link>
          </div>
        </div>
      </section>



      <section className="section" id="services" aria-labelledby="services-title">

        <div className="container">

          <div className="section-head">

            <div>

              <p className="eyebrow">Services</p>

              <h2 className="section-title" id="services-title">

                {numberToWord(services.length)} ways we get involved.

              </h2>

            </div>

            <Link href="/services" className="text-link">

              All services

              <ArrowRight size={14} className="arrow" />

            </Link>

          </div>



          {services.length > 0 ? (

            <ServiceGrid services={services} />

          ) : (

            <div className="empty-state">

              <h3>The service catalogue is empty.</h3>

              <p>Add services from the admin panel and they will appear here.</p>

              <Link href="/admin/services" className="btn btn--ghost btn--sm">

                Open admin

              </Link>

            </div>

          )}

        </div>

      </section>



      <section className="section" aria-labelledby="work-title">

        <div className="container">

          <div className="section-head">

            <div>

              <p className="eyebrow">Selected work</p>

              <h2 className="section-title" id="work-title">

                Systems in daily use.

              </h2>

            </div>

            <Link href="/work" className="text-link">

              All case studies

              <ArrowRight size={14} className="arrow" />

            </Link>

          </div>



          {cases.length > 0 ? (

            cases.map((project, index) => (

              <div key={project.id}>

                <article className={`case ${index % 2 === 1 ? 'case--flip' : ''}`}>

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

                    <ul className="case__highlights">

                      {project.highlights.slice(0, 2).map((highlight) => (

                        <li key={highlight}>

                          <Check size={14} />

                          {highlight}

                        </li>

                      ))}

                    </ul>

                    <Link href={`/work/${project.slug}`} className="text-link" style={{ alignSelf: 'flex-start', marginTop: '0.4rem' }}>

                      Read the case study

                      <ArrowRight size={14} className="arrow" />

                    </Link>

                  </div>

                </article>

              </div>

            ))

          ) : (

            <div className="empty-state">

              <h3>No case studies published yet.</h3>

              <p>Publish a project in the admin panel to feature it here.</p>

            </div>

          )}

        </div>

      </section>



      <ClientsSection clients={clients} />



      <TechBand />

      <section className="section process-band" aria-labelledby="process-title">

        <div className="container process-band__grid">

          <div className="process-band__intro">

            <p className="eyebrow">How we work</p>

            <h2 id="process-title">Fortnightly slices. No launch-day theatre.</h2>

            <p>

              Every engagement follows the same spine, sized to the problem. You always know what is

              being built, what it costs, and what happens next.

            </p>

          </div>



          <ol className="process">

            {steps.map((step) => (

              <li className="process__step" key={step.title}>

                <span className="process__node" aria-hidden="true" />

                <h3 className="process__title">{step.title}</h3>

                <p className="process__copy">{step.copy}</p>

                <div className="process__output">

                  <span className="process__output-label">Output</span>

                  <span className="process__output-name">{step.output}</span>

                </div>

              </li>

            ))}

          </ol>

        </div>

      </section>



      {lead ? (

        <section className="section" aria-labelledby="voices-title">

          <div className="container">

            <div className="section-head">

              <div>

                <p className="eyebrow">In their words</p>

                <h2 className="section-title" id="voices-title">

                  What changes after launch.

                </h2>

              </div>

            </div>



            <div className="quote-block">

                <figure className="quote">

                  <blockquote className="quote__text">{lead.quote}</blockquote>

                  <figcaption className="quote__by">

                    <strong>{lead.author}</strong>

                    <span>{lead.role}</span>

                    <span>{lead.company}</span>

                  </figcaption>

                </figure>



              {sideQuotes.length > 0 ? (

                <div className="quote-side">

                  {sideQuotes.map((item) => (

                    <QuoteCard item={item} key={item.id} />

                  ))}

                </div>

              ) : null}

            </div>

            {moreQuotes.length > 0 ? (

              <div className="quote-grid">

                {moreQuotes.map((item) => (

                  <QuoteCard item={item} key={item.id} />

                ))}

              </div>

            ) : null}

          </div>

        </section>

      ) : null}



      <section className="section" aria-labelledby="insights-title">

        <div className="container">

          <div className="section-head">

            <div>

              <p className="eyebrow">Insights</p>

              <h2 className="section-title" id="insights-title">

                Notes from the build.

              </h2>

            </div>

            <Link href="/insights" className="text-link">

              All insights

              <ArrowRight size={14} className="arrow" />

            </Link>

          </div>



          {latestPosts.length > 0 ? (

            <ul className="post-list">

              {latestPosts.map((post) => (

                <li key={post.id}>

                  <Link href={`/insights/${post.slug}`} className="post-row">

                    <span className="post-row__meta">

                      <span>{post.category}</span>

                      <span>{formatDate(post.publishedAt)}</span>

                    </span>

                    <span className="post-row__title">{post.title}</span>

                    <span className="post-row__time">{post.readMinutes} min read</span>

                  </Link>

                </li>

              ))}

            </ul>

          ) : (

            <div className="empty-state">

              <h3>Nothing published yet.</h3>

              <p>Draft an article in the admin panel and publish it when it is ready.</p>

            </div>

          )}

        </div>

      </section>



      <CtaBand />

    </>

  );

}







