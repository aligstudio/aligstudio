import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { RevealObserver } from '@/components/RevealObserver';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SmartLink } from '@/components/SmartLink';
import { WorkCover, workCoverSource } from '@/components/WorkCover';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { workSlug } from '@/lib/utils';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateStaticParams() {
  const { works } = await getContent();
  return works.items.map((item, index) => ({ slug: workSlug(item, index, works.items) }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getContent();
  const items = content.works.items;
  const item = items.find((work, idx) => workSlug(work, idx, items) === slug);
  if (!item) notFound();
  return pageMetadata(content, {
    title: item.title,
    description: item.description,
    path: '/calismalar/' + slug,
    image: workCoverSource(item, slug)
  });
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  const items = content.works.items;
  const labels = content.works.labels || {
    backToWorks: 'Çalışmalar',
    year: 'Yıl',
    category: 'Kategori',
    scope: 'Kapsam',
    visitProject: 'Projeyi gör',
    similarPrompt: 'Benzer bir iş mi?',
    similarCta: 'Konuşalım',
    nextWork: 'Sıradaki çalışma'
  };

  const index = items.findIndex((work, idx) => workSlug(work, idx, items) === slug);
  if (index === -1) notFound();

  const item = items[index];
  const nextIndex = (index + 1) % items.length;
  const next = items.length > 1 ? items[nextIndex] : null;
  const nextSlug = next ? workSlug(next, nextIndex, items) : '';
  const external = item.url && /^https?:\/\//.test(item.url) ? item.url : '';

  return (
    <>
      <RevealObserver />
      <SiteHeader content={content} />
      <main id="main" tabIndex={-1}>
        <article className="case-study">
          <header className="case-hero">
            <div className="container">
              <Link href="/calismalar" className="page-hero__back">
                <Icon name="chevronLeft" size={15} /> {labels.backToWorks}
              </Link>
              <div className="case-hero__grid">
                <div className="case-hero__intro">
                  <h1>{item.title}</h1>
                  <p className="case-hero__lead">{item.description}</p>
                  <dl className="case-facts">
                    {item.category ? (
                      <div>
                        <dt>{labels.category}</dt>
                        <dd>{item.category}</dd>
                      </div>
                    ) : null}
                    {item.year ? (
                      <div>
                        <dt>{labels.year}</dt>
                        <dd>{item.year}</dd>
                      </div>
                    ) : null}
                    {item.tags.length > 0 ? (
                      <div className="case-facts__scope">
                        <dt>{labels.scope}</dt>
                        <dd>{item.tags.join(' · ')}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {external ? (
                    <a href={external} target="_blank" rel="noreferrer" className="btn btn--ghost">
                      {labels.visitProject} <Icon name="external" size={16} />
                    </a>
                  ) : null}
                </div>

                <WorkCover item={item} slug={slug} priority />
              </div>
            </div>
          </header>

          <div className="container">
            {item.details?.trim() ? (
              <section className="case-details">
                <h2>Proje hakkında</h2>
                {item.details.trim().split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </section>
            ) : null}

            <div className="case-contact">
              <p>{labels.similarPrompt}</p>
              <SmartLink href="/#iletisim" className="btn btn--accent">
                {labels.similarCta} <Icon name="arrowUpRight" size={16} />
              </SmartLink>
            </div>

            {next ? (
              <section className="case-next">
                <div className="case-next__head">
                  <h2>{labels.nextWork}</h2>
                  <Link href="/calismalar" className="link-arrow">
                    {content.works.allLinkLabel || labels.backToWorks} <Icon name="arrowRight" size={15} />
                  </Link>
                </div>
                <Link href={`/calismalar/${nextSlug}`} className="case-next__link">
                  <WorkCover item={next} slug={nextSlug} sizes="180px" />
                  <div>
                    <span className="work-card__meta">{[next.category, next.year].filter(Boolean).join(' · ')}</span>
                    <strong>{next.title}</strong>
                  </div>
                  <Icon name="arrowUpRight" size={22} />
                </Link>
              </section>
            ) : null}
          </div>
        </article>
      </main>
      <SiteFooter content={content} />
    </>
  );
}
