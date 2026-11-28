import Link from 'next/link';
import type { Service } from '@pinnacle/types';
import { ArrowRight, serviceIcons } from './icons';

export function ServiceGrid({ services }: { services: Service[] }) {
  return (
    <ul className="service-grid">
      {services.map((service) => {
        const Icon = serviceIcons[service.icon] ?? serviceIcons.code;
        return (
          <li key={service.id}>
            <Link href={`/services/${service.slug}`} className="service-card">
              <div className="service-card__head">
                <span className="service-card__icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <h3 className="service-card__title">{service.title}</h3>
              </div>
              <p className="service-card__tagline">{service.tagline}</p>
              <span className="service-card__foot">
                <span className="service-card__meta">{service.engagement}</span>
                <span className="service-card__link">
                  Explore service
                  <ArrowRight size={13} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
