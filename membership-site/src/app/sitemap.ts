import type { MetadataRoute } from 'next';
import { SESSIONS, scriptHref } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

const PUBLIC_PATHS = [
  '',
  '/library',
  '/pricing',
  '/how-to-listen',
  '/faq',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/cookies',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PUBLIC_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: (path === '' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
    priority: path === '' ? 1 : path === '/library' || path === '/pricing' ? 0.8 : 0.6,
  }));

  const transcripts = SESSIONS.map((session) => ({
    url: `${SITE_URL}${scriptHref(session)}`,
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  return [...pages, ...transcripts];
}
