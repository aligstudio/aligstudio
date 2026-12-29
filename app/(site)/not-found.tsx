import { SiteMissingPage } from '@/components/SiteMissingPage';
import { getContent } from '@/lib/content';

export default async function NotFound() {
  const { notFound } = await getContent();
  return <SiteMissingPage notFound={notFound} />;
}
