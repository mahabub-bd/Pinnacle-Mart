import type { MetadataRoute } from 'next';
import { apiGet } from '@/lib/api';
import type { Post, Project, Service } from '@pinnacle/types';

export const dynamic = 'force-dynamic';

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/services', '/work', '/insights', '/about', '/contact'].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));

  try {
    const [services, projects, posts] = await Promise.all([
      apiGet<Service[]>('/api/services'),
      apiGet<Project[]>('/api/projects'),
      apiGet<Post[]>('/api/posts'),
    ]);

    return [
      ...staticRoutes,
      ...services.map((service) => ({
        url: `${base}/services/${service.slug}`,
        lastModified: new Date(service.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
      ...projects.map((project) => ({
        url: `${base}/work/${project.slug}`,
        lastModified: new Date(project.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
      ...posts.map((post) => ({
        url: `${base}/insights/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
