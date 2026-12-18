import type { Metadata } from 'next';
import { Icon } from '@/components/icons';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SmartLink } from '@/components/SmartLink';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { serviceEntries } from '@/lib/services';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const { services } = content;
  return pageMetadata(content, {
    title: services.allLinkLabel || 'Hizmetler',
    description: services.description,
    path: '/hizmetler'
  });
}

export default async function ServicesPage() {
  const content = await getContent();
  const { services } = content;
  const items = serviceEntries(services.items);
  const eyebrow = services.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '');

  return (
    <>
      <SiteHeader content={content} />
      <main id="main" tabIndex={-1} className="services-page">
        <header className="services-intro">
          <div className="container services-intro__layout">
            <div>
              {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
              <h1>{services.title}</h1>
              <p className="services-intro__desc">{services.description}</p>
            </div>
            <img
              src="/services-cover.webp"
              alt=""
              width={1188}
              height={792}
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </header>

        <div className="container services-directory">
          {items.length > 1 ? (
            <nav className="service-nav" aria-label="Hizmet başlıkları">
              {items.map(({ service, id }) => (
                <a key={id} href={'#' + id}>
                  {service.title}
                  <Icon name="chevronDown" size={17} />
                </a>
              ))}
            </nav>
          ) : null}

          {items.length > 0 ? (
            <div className="service-index">
              {items.map(({ service, id }) => {
                const tags = service.tags.map((tag) => tag.trim()).filter(Boolean);
                return (
                  <article key={id} id={id} className="service-entry">
                    <header className="service-entry__heading">
                      <span className="service-icon">
                        <Icon name={service.icon} size={24} />
                      </span>
                      <h2>{service.title}</h2>
                    </header>
                    <div className="service-entry__content">
                      <p className="service-entry__desc">{service.description}</p>
                      {service.details ? (
                        <p className="service-entry__details">{service.details}</p>
                      ) : null}
                      {tags.length > 0 ? (
                        <ul className="service-entry__scope" aria-label="Hizmet kapsamı">
                          {tags.map((tag, tagIndex) => <li key={tagIndex}>{tag}</li>)}
                        </ul>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}

          <div className="services-note services-inquiry">
            <p>
              {services.calloutText || 'Projenin kapsamını birlikte netleştirelim.'}
            </p>
            <SmartLink href={services.calloutCtaHref || '/#iletisim'} className="btn btn--accent">
              {services.calloutCtaLabel || 'Brief paylaş'} <Icon name="arrowUpRight" size={16} />
            </SmartLink>
          </div>
        </div>
      </main>
      <SiteFooter content={content} />
    </>
  );
}
