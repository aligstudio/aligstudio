import type { SiteContent } from '@/lib/types';
import { SiteHeaderClient } from './SiteHeaderClient';

export function SiteHeader({ content }: { content: SiteContent }) {
  const { brand, nav, header, contact: { email, whatsapp, location } } = content;
  return <SiteHeaderClient brand={brand} nav={nav} header={header} contact={{ email, whatsapp, location }} />;
}
