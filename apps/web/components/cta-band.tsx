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
    <section className="cta" aria-labelledby="cta-title">
      <svg
        className="cta__trace"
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

      <div className="container cta__inner">
        <div>
          <h2 className="cta__title" id="cta-title">
            {title}
          </h2>
          <p className="cta__copy">{copy}</p>
        </div>
        <div className="cta__actions">
          <Link href={primary.href} className="btn btn--primary">
            {primary.label}
            <ArrowRight size={16} className="arrow" />
          </Link>
          <Link href={secondary.href} className="btn btn--ghost">
            {secondary.label}
          </Link>
          <p className="cta__note">NO SALES SEQUENCE. ONE REPLY WITHIN TWO WORKING DAYS.</p>
        </div>
      </div>
    </section>
  );
}
