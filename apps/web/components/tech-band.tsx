import type { CSSProperties, ReactNode } from 'react';
import {
  siAndroid,
  siCypress,
  siDocker,
  siFastapi,
  siGithubactions,
  siGrafana,
  siJavascript,
  siJest,
  siKotlin,
  siLinux,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siSentry,
  siTailwindcss,
  siTypescript,
} from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';

import { stackGroups, type StackItem } from '@/lib/stack';

const icons: Record<string, SimpleIcon> = {
  siAndroid,
  siCypress,
  siDocker,
  siFastapi,
  siGithubactions,
  siGrafana,
  siJavascript,
  siJest,
  siKotlin,
  siLinux,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siSentry,
  siTailwindcss,
  siTypescript,
};

const customIcons: Record<string, ReactNode> = {
  aws: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 16.5A4.5 4.5 0 0 1 7.2 7.6a5.5 5.5 0 0 1 10.6 1.5A3.5 3.5 0 0 1 18.5 16.5H6.5Z" />
      <path d="M5 19.5c4.2 2 9.8 2 14 0" />
    </svg>
  ),
  vps: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="6.5" rx="1.5" />
      <rect x="3" y="13.5" width="18" height="6.5" rx="1.5" />
      <circle cx="7" cy="7.25" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="7" cy="16.75" r="0.8" fill="currentColor" stroke="none" />
      <path d="M11 7.25h6M11 16.75h6" />
    </svg>
  ),
  s3: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
      <path d="M5 6.5l1.6 11.2c.2 1.2 2.5 2.1 5.4 2.1s5.2-.9 5.4-2.1L19 6.5" />
      <path d="M5.7 11.8c1.1 1 3.5 1.7 6.3 1.7s5.2-.7 6.3-1.7" />
    </svg>
  ),
  supertest: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6M10 3v5.5L5.4 17.2A2 2 0 0 0 7.2 20h9.6a2 2 0 0 0 1.8-2.8L14 8.5V3" />
      <path d="M7.5 15h9" />
    </svg>
  ),
  patches: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5.5c0 4.5-3 8.1-7 9.5-4-1.4-7-5-7-9.5V6l7-3Z" />
      <path d="m9.2 12.2 2 2 3.8-4" />
    </svg>
  ),
};

const totalTools = stackGroups.reduce((total, group) => total + group.items.length, 0);

function TechChip({ item }: { item: StackItem }) {
  const icon = item.icon ? icons[item.icon] : undefined;
  const customIcon = item.icon ? customIcons[item.icon] : undefined;
  const style = {
    '--tech-color': item.color,
    ...(item.darkColor ? { '--tech-color-dark': item.darkColor } : {}),
  } as CSSProperties;

  return (
    <li className="tech-chip" style={style}>
      <span className="tech-chip__logo" aria-hidden="true">
        {icon ? (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={icon.path} />
          </svg>
        ) : customIcon ? (
          customIcon
        ) : (
          <span className="font-mono text-[11px] font-semibold leading-none">{item.name.charAt(0)}</span>
        )}
      </span>
      <span className="tech-chip__name">{item.name}</span>
    </li>
  );
}

export function TechBand() {
  return (
    <section className="border-t border-line py-[clamp(3rem,5.5vw,4.75rem)]" aria-labelledby="tech-title">
      <div className="container grid gap-[clamp(2rem,4vw,3.25rem)] min-[980px]:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] min-[980px]:items-start min-[980px]:gap-[clamp(3rem,5vw,5rem)]">
        <header className="tech-band__intro min-[980px]:sticky min-[980px]:top-24">
          <p className="eyebrow">Technology</p>
          <h2 className="mt-[0.7rem] max-w-[15ch] text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.02] tracking-[-0.035em]" id="tech-title">
            The stack we work in.
          </h2>
          <p className="mt-4 max-w-[34ch] text-[0.9375rem] leading-[1.6] text-fg-2">
            Chosen per problem, not per fashion. These are the tools we ship, hand over and
            support.
          </p>

          <dl className="mt-[1.9rem] grid grid-cols-[repeat(3,minmax(0,1fr))] border-y border-line [&_dd]:mb-0 [&_dd]:mt-[0.25rem] [&_dd]:text-[1.0625rem] [&_dd]:font-medium [&_dd]:leading-[1.15] [&_dd]:tracking-[-0.02em] [&_dd]:text-fg [&_dt]:font-mono [&_dt]:text-[9px] [&_dt]:uppercase [&_dt]:tracking-[0.14em] [&_dt]:text-fg-3 [&_>div]:py-[0.8rem] [&_>div]:pr-[0.75rem] [&_>div+div]:border-l [&_>div+div]:pl-[0.9rem]">
            <div>
              <dt>Layers</dt>
              <dd>{String(stackGroups.length).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Tools</dt>
              <dd>{totalTools}</dd>
            </div>
            <div>
              <dt>Coverage</dt>
              <dd>End to end</dd>
            </div>
          </dl>

          <figure className="mb-0 mt-6 overflow-hidden rounded-lg border border-line bg-surface-2 shadow-[var(--shadow-sm)] [&_img]:block [&_img]:aspect-[3/2] [&_img]:w-full [&_img]:object-cover [&_img]:[object-position:center_35%]">
            <img
              src="/images/tech-stack.jpg"
              alt="Engineers writing and reviewing application code on studio monitors"
              loading="lazy"
            />
          </figure>
        </header>

        <ol className="grid border-t border-line">
          {stackGroups.map((group, index) => (
            <li className="grid grid-cols-[2rem_minmax(0,1fr)] [grid-template-areas:'index_head'_'._items'] min-[760px]:grid-cols-[2.5rem_minmax(0,1fr)] min-[980px]:grid-cols-[2.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] min-[980px]:[grid-template-areas:'index_head_items'] min-[980px]:items-start min-[980px]:gap-x-6 min-[980px]:gap-y-4 min-[980px]:py-[1.3rem] gap-x-[0.75rem] gap-y-2 border-b border-line py-[1.15rem] hover:[&_.tech-row__index]:text-accent hover:[&_.tech-row__label]:text-accent focus-within:[&_.tech-row__index]:text-accent focus-within:[&_.tech-row__label]:text-accent" key={group.label}>
              <span className="tech-row__index [grid-area:index] pt-[0.2rem] font-mono text-[10px] tracking-[0.08em] tabular-nums text-fg-3" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="tech-row__head [grid-area:head] grid min-w-0 gap-[0.3rem]">
                <h3 className="tech-row__label text-[1.0625rem] font-medium leading-[1.2] tracking-[-0.015em]">{group.label}</h3>
                {group.note ? <p className="max-w-[46ch] text-[13px] leading-[1.5] text-fg-3">{group.note}</p> : null}
              </div>

              <ul className="tech-row__items [grid-area:items] flex flex-wrap gap-[0.45rem] pt-[0.15rem] min-[980px]:pt-0">
                {group.items.map((item) => (
                  <TechChip item={item} key={item.name} />
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
