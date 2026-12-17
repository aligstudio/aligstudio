import Image from 'next/image';
import type { SiteContent } from '@/lib/types';
import { extractYouTubeId } from '@/lib/utils';
import { Icon } from '../icons';
import { SmartLink } from '../SmartLink';

export function Hero({ hero }: { hero: SiteContent['hero'] }) {
  const showcase = hero.showcase;
  const videoId = extractYouTubeId(showcase?.videoUrl);
  const videoHref = videoId
    ? `https://www.youtube.com/watch?v=${videoId}`
    : showcase?.videoUrl;
  // The original showcase reused the header logo as its cover.
  const customImage = showcase?.image === '/logo.png' ? '' : showcase?.image;
  const poster = customImage || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '');
  const hasCaption = Boolean(showcase?.title || showcase?.subtitle);

  return (
    <section className="hero" id="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__layout">
          <div className="hero__copy">
            {hero.eyebrow ? <p className="eyebrow hero__eyebrow">{hero.eyebrow}</p> : null}

            <h1 className="hero__title" id="hero-title">
              <span>{hero.title}</span>
              {hero.titleAccent ? <em>{hero.titleAccent}</em> : null}
            </h1>

            <p className="hero__desc">{hero.description}</p>

            <div className="hero__actions">
              <SmartLink href={hero.primaryCta.href} className="btn btn--accent btn--lg">
                {hero.primaryCta.label} <Icon name="arrowUpRight" size={18} />
              </SmartLink>
              <SmartLink href={hero.secondaryCta.href} className="btn btn--ghost btn--lg">
                {hero.secondaryCta.label} <Icon name="arrowRight" size={17} />
              </SmartLink>
            </div>

            {hero.availability ? (
              <p className="hero__availability">
                <span className="status-dot" aria-hidden="true" />
                {hero.availability}
              </p>
            ) : null}
          </div>

          <figure className="hero-showcase">
            <div className={`hero-showcase__media${poster ? ' hero-showcase__media--custom' : ''}`}>
              {poster ? (
                <img src={poster} alt="" fetchPriority="high" decoding="async" />
              ) : (
                <Image
                  src="/studio-cover.webp"
                  alt=""
                  fill
                  sizes="(max-width: 760px) 94vw, (max-width: 1350px) 45vw, 575px"
                  priority
                  fetchPriority="high"
                />
              )}
              {videoHref ? (
                <SmartLink href={videoHref} className="btn btn--accent btn--sm hero-showcase__play">
                  <Icon name="play" size={16} /> Showreel izle
                </SmartLink>
              ) : null}
            </div>
            {hasCaption ? (
              <figcaption className="hero-showcase__caption">
                {showcase?.title ? <strong>{showcase.title}</strong> : null}
                {showcase?.subtitle ? <span>{showcase.subtitle}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        </div>

        {hero.stats.length > 0 ? (
          <dl className="hero__stats">
            {hero.stats.map((stat, index) => (
              <div className="hero-stat" key={`${stat.value}-${stat.label}-${index}`}>
                <dt className="hero-stat__label">{stat.label}</dt>
                <dd className="hero-stat__value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}
