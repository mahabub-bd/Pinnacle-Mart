import type { Metadata, Viewport } from 'next';
import { display, mono } from './fonts';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pinnacle Mart — Software Engineering & IT Consultancy',
    template: '%s · Pinnacle Mart',
  },
  description:
    'Pinnacle Mart designs, builds and runs the operational software businesses depend on: internal systems, customer platforms, integrations and the infrastructure underneath them.',
  applicationName: 'Pinnacle Mart',
  authors: [{ name: 'Pinnacle Mart' }],
  openGraph: {
    type: 'website',
    siteName: 'Pinnacle Mart',
    title: 'Pinnacle Mart — Software Engineering & IT Consultancy',
    description:
      'Internal systems, customer platforms, integrations and cloud infrastructure — designed, shipped and supported from Dhaka.',
    url: siteUrl,
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f3ee' },
    { media: '(prefers-color-scheme: dark)', color: '#07110d' },
  ],
};

// Applies the stored theme before first paint so there is no flash of the wrong surface.
const themeScript = `(function(){try{var s=localStorage.getItem('pm-theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=(s==='light'||s==='dark')?s:(m?'dark':'light');document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${display.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
