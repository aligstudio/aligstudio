import type { Metadata } from 'next';
import { Icon } from '@/components/icons';
import { RevealObserver } from '@/components/RevealObserver';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SmartLink } from '@/components/SmartLink';
import { WorksExplorer } from '@/components/WorksExplorer';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return pageMetadata(content, {
    title: content.works.allLinkLabel || 'Çalışmalar',
    description: content.works.description,
    path: '/calismalar'
  });
}

export default async function WorksPage() {
  const content = await getContent();
  return (
    <>
      <RevealObserver />
      <SiteHeader content={content} />
      <main id="main" tabIndex={-1} className="works-page">
        <header className="portfolio-intro">
          <div className="container">
            <p className="eyebrow">{content.works.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '')}</p>
            <h1>{content.works.title}</h1>
            <p className="portfolio-intro__desc">{content.works.description}</p>
          </div>
        </header>

        <section className="page-list">
          <div className="container">
            <WorksExplorer
              items={content.works.items}
              filterAllLabel={content.works.filterAllLabel}
            />

            <div className="services-note" data-reveal>
              <p>
                {content.works.calloutText ||
                  'Senin işin de burada olabilir. Kısa bir brief yeter; gerisini birlikte kurgularız.'}
              </p>
              <SmartLink
                href={content.works.calloutCtaHref || '/#iletisim'}
                className="btn btn--accent"
              >
                {content.works.calloutCtaLabel || 'Projeni anlat'}{' '}
                <Icon name="arrowUpRight" size={16} />
              </SmartLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter content={content} />
    </>
  );
}
