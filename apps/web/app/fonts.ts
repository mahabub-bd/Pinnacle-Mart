import localFont from 'next/font/local';

/**
 * Two faces only.
 * Familjen Grotesk carries display and body; its tight apertures and slightly
 * condensed caps give the consultancy copy an engineered, non-generic voice.
 * IBM Plex Mono is reserved for labels, metadata and anything measured.
 */
export const display = localFont({
  src: [
    {
      path: '../public/fonts/familjen-grotesk-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
  ],
  variable: '--font-display',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
  preload: true,
});

export const mono = localFont({
  src: [
    { path: '../public/fonts/ibm-plex-mono-400-latin.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/ibm-plex-mono-500-latin.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
  fallback: ['Consolas', 'ui-monospace', 'monospace'],
  preload: true,
});
