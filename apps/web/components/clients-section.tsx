import Link from 'next/link';
import type { Client } from '@pinnacle/types';
import { ArrowUpRight } from './icons';

export function ClientsSection({ clients }: { clients: Client[] }) {
  if (clients.length === 0) return null;

  return (
    <section className="clients-band" aria-labelledby="clients-title">
      <div className="container">
        <div className="clients-band__head">
          <div>
            <p className="eyebrow" id="clients-title">
              Clients
            </p>
            <h2 className="clients-band__title">Teams we build for.</h2>
          </div>
          <p className="clients-band__note">Public platforms and internal systems, in production.</p>
        </div>

        <ul className="clients-band__grid">
          {clients.map((client) => {
            const isExternal = Boolean(client.linkUrl?.startsWith('http'));
            const body = (
              <>
                <span className="client-card__sector">{client.sector}</span>
                {client.logoUrl ? (
                  <span className="client-card__logo">
                    <img src={client.logoUrl} alt={`${client.name} logo`} loading="lazy" />
                  </span>
                ) : (
                  <span className="client-card__name">{client.name}</span>
                )}
                <span className="client-card__what">{client.note}</span>
                {client.linkUrl ? (
                  <span className="client-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                ) : null}
              </>
            );

            let content;
            if (!client.linkUrl) {
              content = <div className="client-card__link">{body}</div>;
            } else if (isExternal) {
              content = (
                <a
                  className="client-card__link"
                  href={client.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${client.name} — open live site`}
                >
                  {body}
                </a>
              );
            } else {
              content = (
                <Link
                  className="client-card__link"
                  href={client.linkUrl}
                  aria-label={`${client.name} — read the case study`}
                >
                  {body}
                </Link>
              );
            }

            return (
              <li className="client-card" key={client.id}>
                {content}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
