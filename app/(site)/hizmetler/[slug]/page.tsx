import type { Metadata } from 'next';
import { SiteLink } from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { serviceEntries } from '@/lib/services';

export const dynamic = 'force-static';
export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { services } = await getContent();
  return serviceEntries(services.items).map(({ id }) => ({ slug: id }));
}

async function getService(slug: string) {
  const content = await getContent();
  const entries = serviceEntries(content.services.items);
  const entry = entries.find(({ id }) => id === slug);
  if (!entry) notFound();
  return { content, service: entry.service, other: entries.filter(({ id }) => id !== slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { content, service } = await getService(slug);
  return pageMetadata(content, {
    title: service.title,
    description: service.description,
    path: `/hizmetler/${slug}`
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const { service, other } = await getService(slug);

  return (
    <main id="main" tabIndex={-1}>
      <article>
        <header className="container page-intro case-intro">
          <SiteLink href="/hizmetler" className="back-link"><Icon name="chevronLeft" size={17} /> Hizmetler</SiteLink>
          <h1>{service.title}</h1>
          <p>{service.description}</p>
          <SiteLink href={`/iletisim?hizmet=${encodeURIComponent(slug)}`} className="btn btn--accent">
            Bu hizmeti konuşalım <Icon name="arrowUpRight" size={18} />
          </SiteLink>
        </header>
        {service.details || service.tags.length ? (
          <section className="container section case-story" aria-labelledby="service-scope">
            <h2 id="service-scope">Hizmet kapsamı</h2>
            <div className="case-story__content">
              {service.details?.split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              {service.tags.length ? <ul className="tag-list">{service.tags.map((tag, index) => <li key={index}>{tag}</li>)}</ul> : null}
            </div>
          </section>
        ) : null}
        {other.length ? (
          <section className="section section--tinted">
            <div className="container service-split">
              <h2>Diğer hizmetler</h2>
              <ul className="service-links">
                {other.map(({ service, id }) => (
                  <li key={id}>
                    <SiteLink href={`/hizmetler/${id}`}>
                      <Icon name={service.icon} size={21} />
                      <span>{service.title}</span>
                      <Icon name="arrowUpRight" size={20} />
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </article>
    </main>
  );
}
