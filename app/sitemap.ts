import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { serviceEntries } from '@/lib/services';
import { SITE_URL, workSlug } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { works, services } = await getContent();
  const paths = [
    '/',
    '/hizmetler',
    '/calismalar',
    '/studyo',
    '/iletisim',
    ...serviceEntries(services.items).map(({ id }) => '/hizmetler/' + id),
    '/kvkk',
    '/gizlilik',
    ...works.items.map((item, index) => '/calismalar/' + workSlug(item, index, works.items))
  ];

  return Array.from(new Set(paths), (path) => ({ url: new URL(path, SITE_URL).href }));
}
