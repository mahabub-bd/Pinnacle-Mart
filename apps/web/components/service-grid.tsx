import Link from 'next/link';
import type { Service } from '@pinnacle/types';
import { ArrowRight, serviceIcons } from './icons';

export function ServiceGrid({ services }: { services: Service[] }) {
  return (
    <ul className="service-grid">
      {services.map((service, index) => {
        const Icon = serviceIcons[service.icon] ?? serviceIcons.code;
        return (
          <li key={service.id}>
            <Link href={`/services/${service.slug}`} className="service-card">
              <div className="service-card__top">
                <span className="service-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="service-card__icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
              </div>
              <div className="service-card__head">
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
