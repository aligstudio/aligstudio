import { SiteLink } from './SiteLink';
import type { SiteContent } from '@/lib/types';
import { Icon } from './icons';

export function SiteMissingPage({ notFound }: { notFound: SiteContent['notFound'] }) {
  return (
    <main id="main" tabIndex={-1} className="container page-intro not-found">
      <p className="eyebrow">{notFound.code || '404 / Sayfa bulunamadı'}</p>
      <h1>{notFound.title}</h1>
      <p>{notFound.description}</p>
      <div className="hero__actions">
        <SiteLink href="/" className="btn btn--accent">{notFound.ctaLabel} <Icon name="arrowRight" size={16} /></SiteLink>
        <SiteLink href="/calismalar" className="text-link">Çalışmalara göz at <Icon name="arrowUpRight" size={16} /></SiteLink>
      </div>
    </main>
  );
}
