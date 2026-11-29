import Link from 'next/link';
import type { Service, SiteSettings } from '@pinnacle/types';
import { Facebook, LinkedIn, Mail, MapPin, Phone, X, YouTube } from './icons';
import { Logo } from './logo';

export function SiteFooter({
  settings,
  services,
}: {
  settings: SiteSettings;
  services: Service[];
}) {
  const year = new Date().getFullYear();
  const socials = [
    { name: 'X', href: settings.twitter, Icon: X },
    { name: 'Facebook', href: settings.facebook, Icon: Facebook },
    { name: 'LinkedIn', href: settings.linkedin, Icon: LinkedIn },
    { name: 'YouTube', href: settings.youtube, Icon: YouTube },
  ].filter((social) => Boolean(social.href?.trim()));

  // Ten services read as one endless column; split them into two editorial groups
  // so the footer stays balanced against the other columns.
  const split = Math.ceil(services.length / 2);
  const serviceGroups = [
    { id: 'footer-build', label: 'Build', items: services.slice(0, split) },
    { id: 'footer-run', label: 'Run & host', items: services.slice(split) },
  ].filter((group) => group.items.length > 0);

  return (
    <footer className="border-t border-line bg-bg pb-6 pt-[clamp(3rem,6vw,4.5rem)]">
      <div className="container">
        <div className="grid grid-cols-1 gap-y-10 min-[760px]:grid-cols-[repeat(2,minmax(0,1fr))] min-[760px]:gap-x-[clamp(1.5rem,3vw,2.5rem)] min-[1100px]:grid-cols-[minmax(0,1.45fr)_minmax(0,1.8fr)_minmax(0,0.75fr)_minmax(0,1.1fr)]">
          <div className="max-w-[34ch] [&_.footer__tagline]:mt-[1.1rem] [&_.footer__tagline]:font-mono [&_.footer__tagline]:text-xs [&_.footer__tagline]:uppercase [&_.footer__tagline]:tracking-[0.08em] [&_.footer__tagline]:text-fg-2 [&_p]:mt-4 [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fg-3">
            <Logo height={36} />
            {settings.tagline ? <p className="footer__tagline">{settings.tagline}</p> : null}
            <p>{settings.aboutShort}</p>
            <p className="mono" style={{ marginTop: '1rem' }}>
              EST. {settings.foundedYear} · DHAKA, BANGLADESH
            </p>
          </div>

          <div className="footer__col min-w-0">
            <h2>Services</h2>
            {serviceGroups.length > 0 ? (
              <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-6 min-[760px]:gap-x-8">
                {serviceGroups.map((group) => (
                  <section className="[&_h3]:mb-[0.7rem] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-mono [&_h3]:text-[9px] [&_h3]:font-medium [&_h3]:uppercase [&_h3]:tracking-[0.16em] [&_h3]:text-fg-3 [&_h3]:before:h-px [&_h3]:before:w-2.5 [&_h3]:before:bg-current [&_h3]:before:opacity-50 [&_h3]:before:content-['']" key={group.id} aria-labelledby={group.id}>
                    <h3 id={group.id}>{group.label}</h3>
                    <ul>
                      {group.items.map((service) => (
                        <li key={service.id}>
                          <Link href={`/services/${service.slug}`}>{service.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <ul>
                <li>
                  <Link href="/services">All services</Link>
                </li>
              </ul>
            )}
          </div>

          <div className="[&_h2]:mb-[0.9rem] [&_h2]:font-mono [&_h2]:text-[10px] [&_h2]:font-medium [&_h2]:uppercase [&_h2]:tracking-[0.16em] [&_h2]:text-fg-3 [&_ul]:grid [&_ul]:gap-[0.55rem] [&_a]:text-sm [&_a]:text-fg-2 hover:[&_a]:text-accent">
            <h2>Company</h2>
            <ul>
              <li>
                <Link href="/work">Work</Link>
              </li>
              <li>
                <Link href="/insights">Insights</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/admin">Admin</Link>
              </li>
            </ul>
          </div>

          <div className="[&_h2]:mb-[0.9rem] [&_h2]:font-mono [&_h2]:text-[10px] [&_h2]:font-medium [&_h2]:uppercase [&_h2]:tracking-[0.16em] [&_h2]:text-fg-3 [&_ul]:grid [&_ul]:gap-[0.55rem] [&_a]:text-sm [&_a]:text-fg-2 hover:[&_a]:text-accent">
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex items-start gap-2 [&_svg]:mt-[0.15rem] [&_svg]:flex-none [&_svg]:text-fg-3">
                  <Mail size={15} />
                  {settings.email}
                </a>
              </li>
              <li>
                <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-start gap-2 [&_svg]:mt-[0.15rem] [&_svg]:flex-none [&_svg]:text-fg-3">
                  <Phone size={15} />
                  {settings.phone}
                </a>
              </li>
              <li>
                <span className="inline-flex max-w-[24ch] items-start gap-2 text-[13px] text-fg-3 [&_svg]:mt-[0.15rem] [&_svg]:flex-none [&_svg]:text-fg-3">
                  <MapPin size={15} />
                  {settings.address}
                </span>
              </li>
            </ul>
            {socials.length > 0 ? (
              <div className="mt-[1.1rem] flex gap-[0.4rem] [&_a]:inline-flex [&_a]:h-8 [&_a]:w-8 [&_a]:items-center [&_a]:justify-center [&_a]:rounded-[4px] [&_a]:border [&_a]:border-line [&_a]:text-fg-2 hover:[&_a]:border-accent hover:[&_a]:text-accent">
                {socials.map(({ name, href, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    aria-label={`${settings.siteName} on ${name}`}
                    title={name}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-line pt-[1.25rem] font-mono text-[10px] uppercase tracking-[0.06em] text-fg-3">
          <span>
            © {year} {settings.siteName}
          </span>
        </div>
      </div>
    </footer>
  );
}
