import type { SiteContent } from '@/lib/types';
import { serviceEntries } from '@/lib/services';
import { Icon } from '../icons';
import { SectionHead } from '../SectionHead';
import { SmartLink } from '../SmartLink';

export function Services({ services }: { services: SiteContent['services'] }) {
  const items = serviceEntries(services.items);
  if (items.length === 0) return null;

  return (
    <section className="section services" id="hizmetler">
      <div className="container">
        <SectionHead
          eyebrow={services.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '')}
          title={services.title}
          description={services.description}
          action={
            <SmartLink href="/hizmetler" className="link-arrow">
              {services.allLinkLabel || 'Tüm hizmetler'} <Icon name="arrowRight" size={16} />
            </SmartLink>
          }
        />
        <div className="services__grid">
          {items.map(({ service, id }) => (
            <SmartLink
              key={id}
              href={'/hizmetler#' + id}
              className="service-card"
            >
              <span className="service-icon">
                <Icon name={service.icon} size={23} />
              </span>
              <div className="service-card__copy">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <span className="service-card__arrow">
                <Icon name="arrowUpRight" size={19} />
              </span>
            </SmartLink>
          ))}
        </div>
      </div>
    </section>
  );
}
