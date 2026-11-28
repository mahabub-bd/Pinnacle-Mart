import Link from 'next/link';
import { ArrowRight } from '@/components/icons';

export default function NotFound() {
  return (
    <div className="container" style={{ paddingBlock: 'clamp(4rem, 12vw, 9rem)' }}>
      <p className="eyebrow">404</p>
      <h1 style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', marginTop: '1rem', letterSpacing: '-0.035em' }}>
        That page is not here.
      </h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        The link may be out of date, or the page may have been renamed. The work and the insights are
        still where you left them.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        <Link href="/" className="btn btn--primary">
          Back to home
          <ArrowRight size={16} className="arrow" />
        </Link>
        <Link href="/contact" className="btn btn--ghost">
          Contact us
        </Link>
      </div>
    </div>
  );
}
