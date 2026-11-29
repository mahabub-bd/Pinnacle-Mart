import Link from 'next/link';
import { ArrowRight } from './icons';

export function CtaBand({
  title = 'Tell us what you are replacing.',
  copy = 'A short call, a written scope, and a first slice you can click through. If we are not the right fit, we will say so and point you somewhere better.',
  primary = { href: '/contact', label: 'Start a project' },
  secondary = { href: '/work', label: 'See the work' },
}: {
  title?: string;
  copy?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="relative overflow-hidden border-t border-line bg-deep text-deep-fg" aria-labelledby="cta-title">
      <svg
        className="pointer-events-none absolute -right-[6%] -bottom-[14%] w-[min(420px,32vw)] opacity-30"
        viewBox="0 0 400 300"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid meet"
      >
        <g stroke="rgba(90, 220, 150, 0.5)" strokeWidth="1">
          <path d="M0 60h120v60h90v-40h120" />
          <path d="M0 220h80v-70h110v90h110" />
          <path d="M160 300V210" />
        </g>
        <g fill="var(--accent-bright)">
          <circle cx="120" cy="60" r="3" />
          <circle cx="210" cy="120" r="3" />
          <circle cx="330" cy="80" r="3" />
          <circle cx="80" cy="220" r="3" />
          <circle cx="190" cy="150" r="3" />
          <circle cx="300" cy="240" r="3" />
        </g>
      </svg>

      <div className="container relative z-[1] grid gap-8 py-[clamp(3.5rem,7vw,6rem)] min-[900px]:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] min-[900px]:items-end">
        <div>
          <h2 className="max-w-[18ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-none tracking-[-0.038em]" id="cta-title">
            {title}
          </h2>
          <p className="mt-4 max-w-[44ch] text-base text-deep-fg-2">{copy}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={primary.href} className="btn border-accent-bright bg-accent-bright text-[#06130c] hover:border-[#8af0bb] hover:bg-[#8af0bb]">
            {primary.label}
            <ArrowRight size={16} className="arrow" />
          </Link>
          <Link href={secondary.href} className="btn border-deep-line text-deep-fg hover:border-white/30 hover:bg-white/[0.06]">
            {secondary.label}
          </Link>
          <p className="font-mono text-[11px] tracking-[0.06em] text-deep-fg-2">NO SALES SEQUENCE. ONE REPLY WITHIN TWO WORKING DAYS.</p>
        </div>
      </div>
    </section>
  );
}
