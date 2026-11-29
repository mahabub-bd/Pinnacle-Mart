import type { Metadata } from 'next';
import './admin-primitives.css';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Pinnacle Mart admin' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
