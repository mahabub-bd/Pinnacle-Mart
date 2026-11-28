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
      <header className="masthead">
        <div className="container">
          <p className="eyebrow">Contact</p>
          <h1 className="masthead__title">Tell us what you are replacing.</h1>
          <p className="masthead__lede">
            One paragraph about the problem is enough. We will reply with questions, a rough range,
            and an honest answer about whether we are the right team.
          </p>
        </div>
      </header>

      <div className="container contact-grid">
        <div>
          <ContactForm services={services} />
        </div>

        <aside className="contact-aside">
          <div>
            <p className="contact-aside__label">Email</p>
            <a href={`mailto:${settings.email}`} style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              <Mail size={16} />
              {settings.email}
            </a>
          </div>

          <div className="contact-aside__block">
            <p className="contact-aside__label">Phone</p>
            <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              <Phone size={16} />
              {settings.phone}
            </a>
            <p className="muted" style={{ fontSize: '0.8125rem', marginTop: '0.4rem' }}>
              Sunday to Thursday, 10:00–18:00 (GMT+6).
            </p>
          </div>

          <div className="contact-aside__block">
            <p className="contact-aside__label">Studio</p>
            <address style={{ display: 'flex', gap: '0.5rem' }}>
              <MapPin size={16} style={{ flex: 'none', marginTop: '0.2rem', color: 'var(--fg-3)' }} />
              {settings.address}
            </address>
          </div>

          <div className="contact-aside__block">
            <p className="contact-aside__label">What happens next</p>
            <ol className="next-steps">
              <li>A consultant reads the enquiry and replies within two working days.</li>
              <li>A 30-minute call to understand the operation, not to pitch.</li>
              <li>A written scope with a price, a sequence and what we would leave out.</li>
            </ol>
          </div>

          <div className="contact-aside__block">
            <p className="contact-aside__label">Existing client?</p>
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
