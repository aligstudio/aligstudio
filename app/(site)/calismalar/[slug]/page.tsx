import type { Metadata } from 'next';
import { SiteLink } from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { WorkCover, workCoverSource } from '@/components/WorkCover';
import { SmartLink } from '@/components/SmartLink';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { workSlug } from '@/lib/utils';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateStaticParams() {
  const { works } = await getContent();
  return works.items.map((item, index) => ({ slug: workSlug(item, index, works.items) }));
}

type Props = { params: Promise<{ slug: string }> };

async function getProject(slug: string) {
  const content = await getContent();
  const items = content.works.items;
  const index = items.findIndex((work, index) => workSlug(work, index, items) === slug);
  if (index < 0) notFound();
  return { content, items, index, item: items[index] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { content, item } = await getProject(slug);
  return pageMetadata(content, {
    title: item.title,
    description: item.description,
    path: '/calismalar/' + slug,
    image: workCoverSource(item, slug)
  });
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const { content, item, items, index } = await getProject(slug);
  const { labels } = content.works;
  const nextIndex = (index + 1) % items.length;
  const next = items.length > 1 ? items[nextIndex] : null;
  const nextSlug = next ? workSlug(next, nextIndex, items) : '';
  const details = item.details.trim().split(/\r?\n(?:[ \t]*\r?\n)+/).filter(Boolean);
  const external = /^https?:\/\//.test(item.url) ? item.url : '';

  return (
    <main id="main" tabIndex={-1}>
      <article>
        <header className="container page-intro case-intro">
          <SiteLink href="/calismalar" className="back-link">
            <Icon name="chevronLeft" size={17} /> {labels.backToWorks}
          </SiteLink>
          <p className="eyebrow">{[item.category, item.year].filter(Boolean).join(' · ')}</p>
          <h1>{item.title}</h1>
          <p>{item.description}</p>
        </header>
        <div className="container case-cover">
          <WorkCover item={item} slug={slug} sizes="(max-width: 760px) 92vw, (max-width: 1420px) 92vw, 1312px" priority />
        </div>

        <section className="container section case-story" aria-labelledby="case-scope">
          <div>
            <h2 id="case-scope">{labels.scope}</h2>
            {item.tags.length ? (
              <ul className="tag-list">{item.tags.map((tag, index) => <li key={index}>{tag}</li>)}</ul>
            ) : null}
          </div>
          <div className="case-story__content">
            {details.length ? details.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>{item.description}</p>}
            {external ? (
              <SmartLink href={external} className="text-link">{labels.visitProject} <Icon name="arrowUpRight" size={18} /></SmartLink>
            ) : null}
            <SiteLink href={`/iletisim?ornek=${encodeURIComponent(slug)}`} className="btn btn--accent">
              {labels.similarCta || 'Benzer bir proje konuşalım'} <Icon name="arrowUpRight" size={18} />
            </SiteLink>
          </div>
        </section>

        {next ? (
          <section className="section section--tinted case-next">
            <div className="container">
              <p className="eyebrow">{labels.nextWork}</p>
              <SiteLink href={`/calismalar/${nextSlug}`}>
                <WorkCover item={next} slug={nextSlug} sizes="(max-width: 620px) 92vw, 260px" />
                <h2>{next.title}</h2>
                <Icon name="arrowUpRight" size={30} />
              </SiteLink>
            </div>
          </section>
        ) : null}
      </article>
    </main>
  );
}
