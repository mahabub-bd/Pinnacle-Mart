'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Alert, ArrowLeft } from '@/components/icons';

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="container" style={{ paddingBlock: 'clamp(4rem, 10vw, 8rem)' }}>
      <p className="eyebrow">Content unavailable</p>
      <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginTop: '1rem', letterSpacing: '-0.03em' }}>
        We could not load this page.
      </h1>
      <p className="lede" style={{ marginTop: '1rem' }}>
        {error.message ||
          'The content service did not answer. Nothing you entered has been lost.'}
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn btn--ghost">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>
      <p className="mono" style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Alert size={14} />
        If this keeps happening, the API on port 4000 may be down.
      </p>
    </div>
  );
}
