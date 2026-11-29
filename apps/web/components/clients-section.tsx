import Link from 'next/link';
import type { Client } from '@pinnacle/types';
import { ArrowUpRight } from './icons';

export function ClientsSection({ clients }: { clients: Client[] }) {
  if (clients.length === 0) return null;

  return (
    <section className="border-y border-line bg-bg-2 py-[clamp(2.5rem,5vw,4rem)]" aria-labelledby="clients-title">
      <div className="container">
        <div className="mb-[clamp(1.5rem,3vw,2.25rem)] flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <div>
            <p className="eyebrow" id="clients-title">
              Clients
            </p>
            <h2 className="mt-[0.6rem] text-[clamp(1.5rem,2.8vw,2.2rem)] leading-[1.05] tracking-[-0.03em]">Teams we build for.</h2>
          </div>
          <p className="max-w-[28ch] font-mono text-[11px] tracking-[0.06em] text-fg-3">Public platforms and internal systems, in production.</p>
        </div>

        <ul className="grid border-t border-line max-[860px]:grid-cols-1 min-[860px]:grid-cols-[repeat(3,minmax(0,1fr))] min-[860px]:border-b">
          {clients.map((client) => {
            const isExternal = Boolean(client.linkUrl?.startsWith('http'));
            const body = (
              <>
                <span className="col-start-1 font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">{client.sector}</span>
                {client.logoUrl ? (
                  <span className="inline-flex h-12 max-w-[15rem] items-center justify-start rounded-[3px] border border-line bg-white px-[0.7rem] py-[0.45rem] [&_img]:max-h-[1.9rem] [&_img]:w-auto [&_img]:max-w-[12rem] [&_img]:object-contain">
                    <img src={client.logoUrl} alt={`${client.name} logo`} loading="lazy" />
                  </span>
                ) : (
                  <span className="col-start-1 text-[1.375rem] font-medium leading-[1.2] tracking-[-0.02em] transition-colors group-hover:text-accent">{client.name}</span>
                )}
                <span className="col-start-1 max-w-[40ch] text-[13px] leading-[1.5] text-fg-2">{client.note}</span>
                {client.linkUrl ? (
                  <span className="col-start-2 row-start-1 row-span-3 self-center text-fg-3 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                ) : null}
              </>
            );

            let content;
            if (!client.linkUrl) {
              content = <div className="group grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto] gap-x-3 gap-y-[0.3rem] px-2 pb-[1.2rem] pt-[1.1rem] transition-colors hover:bg-surface min-[860px]:px-6 min-[860px]:pb-6 min-[860px]:pt-[1.4rem]">{body}</div>;
            } else if (isExternal) {
              content = (
                <a
                  className="grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto] gap-x-3 gap-y-[0.3rem] px-2 pb-[1.2rem] pt-[1.1rem] transition-colors hover:bg-surface min-[860px]:px-6 min-[860px]:pb-6 min-[860px]:pt-[1.4rem]"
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
                  className="grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto] gap-x-3 gap-y-[0.3rem] px-2 pb-[1.2rem] pt-[1.1rem] transition-colors hover:bg-surface min-[860px]:px-6 min-[860px]:pb-6 min-[860px]:pt-[1.4rem]"
                  href={client.linkUrl}
                  aria-label={`${client.name} — read the case study`}
                >
                  {body}
                </Link>
              );
            }

            return (
              <li className="border-b border-line max-[860px]:border-r-0 min-[860px]:border-r min-[860px]:[&:nth-child(3n)]:border-r-0 min-[860px]:[&:nth-last-child(-n+3)]:border-b-0" key={client.id}>
                {content}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
