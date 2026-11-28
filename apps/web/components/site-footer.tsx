import Link from 'next/link';
import type { Service, SiteSettings } from '@pinnacle/types';
import { Facebook, Github, Linkedin, Mail, MapPin, Phone } from './icons';
import { Logo } from './logo';

export function SiteFooter({
  settings,
  services,
}: {
  settings: SiteSettings;
  services: Service[];
}) {
  const year = new Date().getFullYear();

  // Ten services read as one endless column; split them into two editorial groups
  // so the footer stays balanced against the other columns.
  const split = Math.ceil(services.length / 2);
  const serviceGroups = [
    { id: 'footer-build', label: 'Build', items: services.slice(0, split) },
    { id: 'footer-run', label: 'Run & host', items: services.slice(split) },
  ].filter((group) => group.items.length > 0);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__about">
            <Logo height={36} />
            <p>{settings.aboutShort}</p>
            <p className="mono" style={{ marginTop: '1rem' }}>
              EST. {settings.foundedYear} · DHAKA, BANGLADESH
            </p>
          </div>

          <div className="footer__col footer__col--services">
            <h2>Services</h2>
            {serviceGroups.length > 0 ? (
              <div className="footer__services">
                {serviceGroups.map((group) => (
                  <section className="footer__group" key={group.id} aria-labelledby={group.id}>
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

          <div className="footer__col">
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

          <div className="footer__col">
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${settings.email}`} className="footer__contact">
                  <Mail size={15} />
                  {settings.email}
                </a>
              </li>
              <li>
                <a href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} className="footer__contact">
                  <Phone size={15} />
                  {settings.phone}
                </a>
              </li>
              <li>
                <span className="footer__contact footer__contact--muted">
                  <MapPin size={15} />
                  {settings.address}
                </span>
              </li>
            </ul>
            <div className="footer__social">
              <a href={settings.linkedin} aria-label="Pinnacle Mart on LinkedIn" target="_blank" rel="noreferrer">
                <Linkedin size={17} />
              </a>
              <a href={settings.github} aria-label="Pinnacle Mart on GitHub" target="_blank" rel="noreferrer">
                <Github size={17} />
              </a>
              <a href={settings.facebook} aria-label="Pinnacle Mart on Facebook" target="_blank" rel="noreferrer">
                <Facebook size={17} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bar">
          <span>
            © {year} {settings.siteName}
          </span>
          <span>Built with Next.js, NestJS and PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
}
