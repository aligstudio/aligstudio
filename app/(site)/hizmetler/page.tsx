import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectCallout } from '@/components/ProjectCallout';
import { Icon } from '@/components/icons';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { serviceEntries } from '@/lib/services';
import { siteHref } from '@/lib/site-navigation';
import { SmartLink } from '@/components/SmartLink';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return pageMetadata(content, { title: 'Hizmetler', description: content.services.description, path: '/hizmetler' });
}

export default async function ServicesPage() {
  const { services, contact } = await getContent();
  const entries = serviceEntries(services.items);

  return (
    <main id="main" tabIndex={-1}>
      <header className="container page-intro">
        <p className="eyebrow">Hizmetler</p>
        <h1>{services.title}</h1>
        <p>{services.description}</p>
      </header>
      <section className="container section section--catalog" aria-label="Hizmet alanları">
        <div className="service-catalog">
          {entries.map(({ service, id }) => (
            <article className="service-catalog__item" id={id} key={id} data-reveal>
              <span className="service-catalog__icon"><Icon name={service.icon} size={25} /></span>
              <h2><Link href={`/hizmetler/${id}`}>{service.title}</Link></h2>
              <p>{service.description}</p>
              <Link href={`/hizmetler/${id}`} className="text-link" aria-label={`${service.title} hakkında`}>
                Hizmeti incele <Icon name="arrowUpRight" size={16} />
              </Link>
            </article>
          ))}
        </div>
        {services.calloutText && services.calloutCtaHref ? (
          <p className="service-catalog__prompt">{services.calloutText}{' '}
            <SmartLink className="text-link" href={siteHref(services.calloutCtaHref)}>
              {services.calloutCtaLabel} <Icon name="arrowUpRight" size={16} />
            </SmartLink>
          </p>
        ) : null}
      </section>
      <ProjectCallout contact={contact} />
    </main>
  );
}
