import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { SITE_URL, workSlug } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { works } = await getContent();
  const paths = [
    '/',
    '/hizmetler',
    '/calismalar',
    '/kvkk',
    '/gizlilik',
    ...works.items.map((item, index) => '/calismalar/' + workSlug(item, index, works.items))
  ];

  return Array.from(new Set(paths), (path) => ({ url: new URL(path, SITE_URL).href }));
}
