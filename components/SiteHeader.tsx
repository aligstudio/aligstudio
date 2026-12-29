import type { SiteContent } from '@/lib/types';
import { siteHref, siteNavigation } from '@/lib/site-navigation';
import { SiteHeaderClient } from './SiteHeaderClient';

export function SiteHeader({ content }: { content: SiteContent }) {
  const { email, whatsapp } = content.contact;
  return (
    <SiteHeaderClient
      brand={content.brand}
      nav={siteNavigation(content.nav)}
      header={{ ...content.header, ctaHref: siteHref(content.header.ctaHref) }}
      contact={{ email, whatsapp }}
    />
  );
}
