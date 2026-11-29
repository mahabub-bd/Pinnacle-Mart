import Link from 'next/link';

import type { Metadata } from 'next';

import { apiGet } from '@/lib/api';

import { formatDate, numberToWord } from '@/lib/format';

import { getSiteSettings } from '@/lib/content';

import type { Client, Post, Project, Service, Testimonial } from '@pinnacle/types';

import { ArrowRight, Check } from '@/components/icons';

import { CtaBand } from '@/components/cta-band';

import { ClientsSection } from '@/components/clients-section';
import { TechBand } from '@/components/tech-band';
import { TestimonialsSection } from '@/components/testimonials-section';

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



      <section className="relative isolate overflow-hidden border-b border-deep-line bg-deep text-deep-fg" aria-labelledby="hero-title">
        <div className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,#000_0%,transparent_92%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(48rem_34rem_at_82%_8%,color-mix(in_oklab,var(--accent-bright)_20%,transparent),transparent_70%),radial-gradient(30rem_24rem_at_4%_92%,color-mix(in_oklab,var(--accent)_16%,transparent),transparent_72%)]" aria-hidden="true" />

        <div className="container relative py-[clamp(1.75rem,3vw,2.5rem)] pt-[clamp(2.25rem,5vw,4rem)]">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-deep-line pb-4 font-mono text-[10px] uppercase tracking-[0.14em] text-deep-fg-2">
            <p className="inline-flex items-center gap-[0.7rem]">
              <span className="relative h-[7px] w-[7px] flex-none rounded-full bg-accent-bright [box-shadow:0_0_0_4px_color-mix(in_oklab,var(--accent-bright)_16%,transparent)]" aria-hidden="true" />
              Software Engineering &amp; IT Consultancy
            </p>
            <p className="inline-flex items-center [&_span+span]:before:mr-[0.6rem] [&_span+span]:before:content-['\b7'] [&_span+span]:before:text-deep-fg-2 [&_span+span]:before:opacity-55">
              <span>Dhaka, Bangladesh</span>
              <span>Est. {settings.foundedYear}</span>
            </p>
          </div>

          <div className="mt-[clamp(2.75rem,6vw,5rem)] grid items-center gap-[clamp(2.5rem,5vw,4rem)] min-[980px]:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] min-[980px]:gap-[clamp(2.5rem,4vw,4rem)] min-[1440px]:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] min-[1440px]:gap-[clamp(2.5rem,4vw,4.5rem)]">
            <div className="hero__content">
              <h1 id="hero-title" className="max-w-[17ch] text-[clamp(2.3rem,5.6vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.05em] [&_em]:relative [&_em]:whitespace-nowrap [&_em]:not-italic [&_em]:text-accent-bright [&_em::after]:absolute [&_em::after]:inset-x-0 [&_em::after]:bottom-[0.02em] [&_em::after]:h-[0.04em] [&_em::after]:min-h-[2px] [&_em::after]:rounded-full [&_em::after]:bg-current [&_em::after]:opacity-70 [&_em::after]:origin-left [&_em::after]:content-['']">
                Software that <em>survives</em>
                <span className="block">the work it was built for.</span>
              </h1>

              <p className="mt-[clamp(1.5rem,3vw,2rem)] max-w-[52ch] text-[clamp(1rem,1.35vw,1.1875rem)] leading-[1.6] text-deep-fg-2">
                We design, build and run the systems operations teams depend on — internal
                software, customer platforms, integrations, and the infrastructure underneath them.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact" className="btn btn--primary btn--lg">
                  Start a project
                  <ArrowRight size={17} className="arrow" />
                </Link>
                <Link href="/work" className="btn btn--outline btn--lg">
                  See the work
                </Link>
              </div>

              <dl className="mt-[clamp(2.25rem,4vw,3rem)] grid gap-x-6 gap-y-4 border-t border-deep-line pt-[1.25rem] min-[560px]:grid-cols-[repeat(3,minmax(0,1fr))] [&_dd]:mb-0 [&_dd]:mt-[0.35rem] [&_dd]:text-sm [&_dd]:leading-[1.4] [&_dd]:text-deep-fg [&_dt]:font-mono [&_dt]:text-[9px] [&_dt]:uppercase [&_dt]:tracking-[0.16em] [&_dt]:text-deep-fg-2 [&_>div]:min-w-0 min-[560px]:[&>div+div]:border-l min-[560px]:[&>div+div]:border-deep-line min-[560px]:[&>div+div]:pl-[1.25rem]">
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

          <div className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-deep-line pt-[1.1rem] font-mono text-[10px] uppercase tracking-[0.12em] text-deep-fg-2">
            <span className="text-deep-fg">How we move</span>
            <ol className="flex flex-wrap gap-x-[0.75rem] gap-y-[0.4rem] [&_li+li]:before:mr-[0.75rem] [&_li+li]:before:content-['\2192'] [&_li+li]:before:text-accent-bright">
              <li>Discovery</li>
              <li>Architecture</li>
              <li>Delivery</li>
              <li>Support</li>
            </ol>
            <Link href="#services" className="ml-auto inline-flex items-center gap-[0.4rem] text-deep-fg transition-colors hover:text-accent-bright [&_svg]:h-[0.85rem] [&_svg]:w-[0.85rem] [&_svg]:rotate-90 [&_svg]:transition-transform hover:[&_svg]:translate-x-[3px] hover:[&_svg]:rotate-90">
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

                <article className={`case grid gap-7 border-t border-line py-[clamp(2.5rem,5vw,4rem)] first-of-type:border-t-0 first-of-type:pt-0 ${index % 2 === 1 ? "case--flip" : ""} min-[900px]:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] min-[900px]:items-center min-[900px]:gap-[clamp(2rem,4vw,4rem)] min-[900px]:[&.case--flip]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] min-[900px]:[&.case--flip_.case__visual]:order-2`}>

                  <div className={`group relative block overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${index % 2 === 1 ? "min-[900px]:order-2" : ""}`}>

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

                    <ul className="mt-1 grid gap-[0.35rem] [&_li]:flex [&_li]:gap-[0.55rem] [&_li]:text-[13px] [&_li]:leading-[1.5] [&_li]:text-fg-3 [&_svg]:mt-[0.2rem] [&_svg]:h-[0.875rem] [&_svg]:w-[0.875rem] [&_svg]:flex-none [&_svg]:text-accent">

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

      <section className="section relative overflow-hidden border-t border-line bg-deep text-deep-fg [&_.eyebrow]:text-deep-fg-2 [&_.eyebrow::before]:bg-accent-bright" aria-labelledby="process-title">

        <div className="container grid gap-[clamp(2.25rem,4vw,3rem)]">

          <div className="[&_h2]:mt-4 [&_h2]:max-w-[16ch] [&_h2]:text-[clamp(1.9rem,3.6vw,2.9rem)] [&_h2]:leading-[1.03] [&_h2]:tracking-[-0.035em] [&_p]:mt-[1.1rem] [&_p]:max-w-[36ch] [&_p]:text-[0.9375rem] [&_p]:text-deep-fg-2">

            <p className="eyebrow">How we work</p>

            <h2 id="process-title">Fortnightly slices. No launch-day theatre.</h2>

            <p>

              Every engagement follows the same spine, sized to the problem. You always know what is

              being built, what it costs, and what happens next.

            </p>

          </div>



          <ol className="grid min-[1020px]:grid-cols-4 min-[1020px]:grid-rows-[auto_auto_auto] min-[1020px]:border-y min-[1020px]:border-deep-line">

            {steps.map((step) => (

              <li className="relative grid gap-[0.35rem] pb-[1.9rem] pl-10 last:pb-0 before:absolute before:bottom-0 before:left-[0.375rem] before:top-[1.1rem] before:w-px before:bg-deep-line before:content-[''] last:before:hidden min-[1020px]:row-span-3 min-[1020px]:[grid-template-rows:subgrid] min-[1020px]:py-[1.5rem] min-[1020px]:pr-[1.75rem] min-[1020px]:pl-0 min-[1020px]:pt-[2.5rem] min-[1020px]:before:left-[0.375rem] min-[1020px]:before:top-0 min-[1020px]:before:h-[1.55rem] min-[1020px]:before:bottom-auto" key={step.title}>

                <span className="absolute left-0 top-[0.35rem] h-3 w-3 border border-deep-fg-2 bg-deep min-[1020px]:top-0 min-[1020px]:-translate-y-1/2" aria-hidden="true" />

                <h3 className="text-[1.0625rem] font-medium tracking-[-0.015em] min-[1020px]:row-start-1">{step.title}</h3>

                <p className="max-w-[34ch] text-sm leading-[1.55] text-deep-fg-2 min-[1020px]:row-start-2 min-[1020px]:mt-[0.45rem] min-[1020px]:max-w-[30ch]">{step.copy}</p>

                <div className="mt-4 grid w-fit min-w-[11rem] gap-[0.15rem] border-t border-deep-line pr-4 pt-[0.55rem] min-[1020px]:row-start-3 min-[1020px]:self-start min-[1020px]:mt-6 min-[1020px]:-mr-[1.75rem] min-[1020px]:w-auto min-[1020px]:min-w-0 min-[1020px]:pr-0">

                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-deep-fg-2">Output</span>

                  <span className="text-[13px] tracking-[-0.01em] text-deep-fg">{step.output}</span>

                </div>

              </li>

            ))}

          </ol>

        </div>

      </section>



      <TestimonialsSection testimonials={testimonials} />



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

            <ul className="border-t border-line">

              {latestPosts.map((post) => (

                <li key={post.id}>

                  <Link href={`/insights/${post.slug}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-[0.35rem] border-b border-line px-2 py-[1.35rem] transition-[background-color,padding-left] hover:bg-surface hover:pl-[0.85rem] min-[760px]:grid-cols-[12rem_minmax(0,1fr)_auto] min-[760px]:items-center min-[760px]:px-3 min-[760px]:py-[1.5rem]">

                    <span className="col-span-full flex flex-wrap gap-2 font-mono min-[760px]:col-auto min-[760px]:flex-col min-[760px]:gap-[0.15rem] text-[10px] uppercase tracking-[0.08em] text-fg-3 [&_span+span]:before:mr-2 [&_span+span]:before:content-['/'] [&_span+span]:before:text-line-strong">

                      <span>{post.category}</span>

                      <span>{formatDate(post.publishedAt)}</span>

                    </span>

                    <span className="text-[clamp(1.0625rem,1.7vw,1.25rem)] font-medium leading-[1.35] tracking-[-0.015em]">{post.title}</span>

                    <span className="whitespace-nowrap font-mono text-[11px] text-fg-3">{post.readMinutes} min read</span>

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







