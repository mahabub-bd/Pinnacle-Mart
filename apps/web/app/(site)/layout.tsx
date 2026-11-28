import { getServicesSafe, getSiteSettings } from '@/lib/content';
import { Motion } from '@/components/motion';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSiteSettings(), getServicesSafe()]);

  return (
    <>
      <SiteHeader services={services} />
      <Motion />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} services={services} />
    </>
  );
}
