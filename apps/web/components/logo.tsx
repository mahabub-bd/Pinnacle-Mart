import Link from 'next/link';

/**
 * The supplied brand lockups. Two files because the wordmark flips colour:
 * `on-dark` is for dark surfaces (white wordmark), `on-light` for light ones.
 */
const LOGOS = {
  onDark: { src: '/brand/pinnacle-mart-on-dark.png', ratio: 1000 / 188 },
  onLight: { src: '/brand/pinnacle-mart-on-light.png', ratio: 1000 / 183 },
};

export function BrandLockup({
  onDark = false,
  height = 30,
}: {
  onDark?: boolean;
  height?: number;
}) {
  if (onDark) {
    return (
      <img
        src={LOGOS.onDark.src}
        alt="Pinnacle Mart"
        width={Math.round(height * LOGOS.onDark.ratio)}
        height={height}
        className="brand__lockup"
        style={{ height }}
        decoding="async"
      />
    );
  }

  return (
    <>
      <img
        src={LOGOS.onLight.src}
        alt="Pinnacle Mart"
        width={Math.round(height * LOGOS.onLight.ratio)}
        height={height}
        className="brand__lockup brand__lockup--on-light"
        style={{ height }}
        decoding="async"
      />
      <img
        src={LOGOS.onDark.src}
        alt=""
        aria-hidden="true"
        width={Math.round(height * LOGOS.onDark.ratio)}
        height={height}
        className="brand__lockup brand__lockup--on-dark"
        style={{ height }}
        decoding="async"
      />
    </>
  );
}

export function Logo({
  href = '/',
  onDark = false,
  height = 30,
}: {
  href?: string;
  onDark?: boolean;
  height?: number;
}) {
  return (
    <Link href={href} className="brand" aria-label="Pinnacle Mart — home">
      <BrandLockup onDark={onDark} height={height} />
    </Link>
  );
}
