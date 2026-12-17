import type { SiteContent } from '@/lib/types';
import { Icon } from '../icons';
import { SmartLink } from '../SmartLink';

export function Studio({ about }: { about: SiteContent['about'] }) {
  const eyebrow = about.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '');
  const points = about.points.filter((point) => point.trim());

  return (
    <section className="section studio" id="studyo" aria-labelledby="studio-title">
      <div className="container">
        <div className="studio__layout">
          <div className="studio__copy">
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h2 className="studio__title" id="studio-title">{about.title}</h2>
            <p className="studio__desc">{about.description}</p>

            {points.length ? (
              <ul className="studio__points">
                {points.map((point, index) => (
                  <li key={index}>
                    <Icon name="check" size={15} />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}

            {about.ctaLabel ? (
              <SmartLink href={about.ctaHref || '/hizmetler'} className="btn btn--ghost">
                {about.ctaLabel} <Icon name="arrowRight" size={16} />
              </SmartLink>
            ) : null}
          </div>

          <figure className="studio__visual">
            <img src={about.image || '/studio-desk.webp'} alt="" loading="lazy" decoding="async" />
            {about.badgeTop || about.badgeBottom ? (
              <figcaption>
                {about.badgeTop ? <span>{about.badgeTop}</span> : null}
                {about.badgeBottom ? <span>{about.badgeBottom}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        </div>

        {about.stats.length > 0 ? (
          <dl className="studio__stats">
            {about.stats.map((stat, index) => (
              <div className="studio-stat" key={index}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}
