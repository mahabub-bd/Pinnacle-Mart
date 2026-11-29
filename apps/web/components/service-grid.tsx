import Link from 'next/link';
import type { Service } from '@pinnacle/types';
import { ArrowRight, serviceIcons } from './icons';

export function ServiceGrid({ services }: { services: Service[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 min-[760px]:grid-cols-[repeat(2,minmax(0,1fr))] min-[1100px]:grid-cols-[repeat(3,minmax(0,1fr))] min-[1536px]:grid-cols-4">
      {services.map((service, index) => {
        const Icon = serviceIcons[service.icon] ?? serviceIcons.code;
        return (
          <li key={service.id}>
            <Link href={`/services/${service.slug}`} className="group relative flex h-full min-h-[13rem] flex-col overflow-hidden rounded-lg border border-line bg-surface p-6 transition-[border-color,background-color,transform] duration-[180ms] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent before:[transform:scaleY(0)] before:origin-top before:transition-transform hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2 hover:before:[transform:scaleY(1)]">
              <div className="mb-[1.1rem] flex items-start justify-between gap-4">
                <span className="font-mono text-xs tracking-[0.12em] text-accent" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="grid h-9 w-9 flex-none place-items-center rounded-[3px] border border-line bg-bg text-accent" aria-hidden="true">
                  <Icon size={20} />
                </span>
              </div>
              <div className="mb-[0.55rem]">
                <h3 className="text-[1.25rem] font-medium leading-[1.2] tracking-[-0.025em]">{service.title}</h3>
              </div>
              <p className="max-w-[42ch] text-[0.9375rem] leading-[1.6] text-fg-2">{service.tagline}</p>
              <span className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">{service.engagement}</span>
                <span className="inline-flex items-center gap-[0.4rem] text-[13px] font-medium text-fg-2 [&_svg]:transition-transform group-hover:text-accent group-hover:[&_svg]:translate-x-[3px]">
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
