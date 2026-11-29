import type { Metadata } from 'next';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { numberToWord } from '@/lib/format';
import type { Service } from '@pinnacle/types';
import { ArrowRight, Check } from '@/components/icons';
import { CtaBand } from '@/components/cta-band';
import { ServiceGrid } from '@/components/service-grid';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Custom software, web platforms, systems integration, cloud reliability, data reporting, domain registration and business email — how Pinnacle Mart gets involved.',
};

export default async function ServicesPage() {
  const services = await apiGet<Service[]>('/api/services');

  return (
    <>
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">Services</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">{numberToWord(services.length)} ways we get involved.</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">
            Most engagements start with one of these and grow into two. We scope the first slice in
            writing, price it, and tell you what we would leave out.
          </p>
        </div>
      </header>

      <section className="section section--flush">
        <div className="container">
          {services.length === 0 ? (
            <div className="empty-state">
              <h2>No services published yet.</h2>
              <p>The catalogue is managed in the admin panel.</p>
              <Link href="/admin/services" className="btn btn--ghost btn--sm">
                Open admin
              </Link>
            </div>
          ) : (
            <ServiceGrid services={services} />
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">What every engagement includes</p>
              <h2 className="section-title">The parts that are not optional.</h2>
            </div>
          </div>
          <div className="grid border-t border-line min-[760px]:grid-cols-2 min-[760px]:gap-x-12">
            {[
              {
                title: 'A written scope before a contract',
                copy: 'What is in, what is out, what it costs and what we need from you. One document, no annexes.',
              },
              {
                title: 'Your team in the loop every fortnight',
                copy: 'A clickable build and a short demo. Feedback goes into the next slice rather than a backlog.',
              },
              {
                title: 'Code and infrastructure you can own',
                copy: 'Your repository, your cloud account, your domain. We leave documentation behind, not a lock-in.',
              },
              {
                title: 'A named person who answers',
                copy: 'One consultant owns the relationship from discovery through support. No handoff to a queue.',
              },
            ].map((item) => (
              <div className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-6" key={item.title} style={{ gridTemplateColumns: '1.5rem 1fr' }}>
                <Check size={16} style={{ color: 'var(--accent)', marginTop: '0.25rem' }} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Not sure which one you need?"
        copy="Describe the problem in a paragraph. We will tell you which service fits — or that you do not need us."
        primary={{ href: '/contact', label: 'Describe the problem' }}
        secondary={{ href: '/work', label: 'See the work' }}
      />
    </>
  );
}
