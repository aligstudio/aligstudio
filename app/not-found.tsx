import { SiteMissingPage } from '@/components/SiteMissingPage';
import { SiteShell } from '@/components/SiteShell';
import { getContent } from '@/lib/content';

export default async function NotFound() {
  const content = await getContent();
  return <SiteShell content={content}><SiteMissingPage notFound={content.notFound} /></SiteShell>;
}
