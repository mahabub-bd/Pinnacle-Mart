import type { Metadata } from 'next';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { getSiteSettings } from '@/lib/content';
import type { Service } from '@pinnacle/types';
import { Mail, MapPin, Phone } from '@/components/icons';
import { ContactForm } from '@/components/contact-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Tell Pinnacle Mart what you are replacing. A consultant replies within two working days with questions and a rough range.',
};

export default async function ContactPage() {
  const [services, settings] = await Promise.all([
    apiGet<Service[]>('/api/services').catch(() => []),
    getSiteSettings(),
  ]);

  return (
    <>
      <header className="border-b border-line py-[clamp(2rem,4vw,3rem)] pt-[clamp(3rem,6vw,5rem)]">
        <div className="container">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 max-w-[24ch] text-[clamp(2.25rem,5vw,3.8rem)] leading-none tracking-[-0.038em]">Tell us what you are replacing.</h1>
          <p className="mt-[1.25rem] max-w-[56ch] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.55] text-fg-2">
            One paragraph about the problem is enough. We will reply with questions, a rough range,
            and an honest answer about whether we are the right team.
          </p>
        </div>
      </header>

      <div className="container contact-grid grid gap-[clamp(2.5rem,5vw,4rem)] py-[clamp(2.5rem,5vw,4rem)] min-[940px]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] min-[940px]:gap-[clamp(3rem,7vw,6rem)]">
        <div>
          <ContactForm services={services} />
        </div>

        <aside className="grid content-start gap-7 [&_a]:text-[0.9375rem] [&_a]:leading-[1.55] [&_a]:text-fg-2 hover:[&_a]:text-accent [&_address]:text-[0.9375rem] [&_address]:not-italic [&_address]:leading-[1.55] [&_address]:text-fg-2">
          <div>
            <p className="mb-[0.4rem] font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Email</p>
            <a href={`mailto:${settings.email}`} style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              <Mail size={16} />
              {settings.email}
            </a>
          </div>

          <div className="border-t border-line pt-4">
            <p className="mb-[0.4rem] font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Phone</p>
            <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              <Phone size={16} />
              {settings.phone}
            </a>
            <p className="muted" style={{ fontSize: '0.8125rem', marginTop: '0.4rem' }}>
              Sunday to Thursday, 10:00–18:00 (GMT+6).
            </p>
          </div>

          <div className="border-t border-line pt-4">
            <p className="mb-[0.4rem] font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Studio</p>
            <address style={{ display: 'flex', gap: '0.5rem' }}>
              <MapPin size={16} style={{ flex: 'none', marginTop: '0.2rem', color: 'var(--fg-3)' }} />
              {settings.address}
            </address>
          </div>

          <div className="border-t border-line pt-4">
            <p className="mb-[0.4rem] font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">What happens next</p>
            <ol className="grid gap-[0.85rem] [counter-reset:step] [&_li]:grid [&_li]:grid-cols-[1.5rem_1fr] [&_li]:gap-[0.6rem] [&_li]:text-[13px] [&_li]:leading-[1.5] [&_li]:text-fg-2 [&_li::before]:text-accent [&_li::before]:font-mono [&_li::before]:text-[11px] [&_li::before]:[counter-increment:step] [&_li::before]:content-[counter(step,decimal-leading-zero)]">
              <li>A consultant reads the enquiry and replies within two working days.</li>
              <li>A 30-minute call to understand the operation, not to pitch.</li>
              <li>A written scope with a price, a sequence and what we would leave out.</li>
            </ol>
          </div>

          <div className="border-t border-line pt-4">
            <p className="mb-[0.4rem] font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3">Existing client?</p>
            <p className="muted" style={{ fontSize: '0.875rem', lineHeight: 1.55 }}>
              Use the support address in your runbook for incidents, or{' '}
              <Link href="/admin" style={{ color: 'var(--accent)' }}>
                sign in to the admin panel
              </Link>{' '}
              to manage content.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
