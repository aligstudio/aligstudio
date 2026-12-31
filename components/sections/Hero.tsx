import Image from 'next/image';
import type { SiteContent } from '@/lib/types';
import { siteHref } from '@/lib/site-navigation';
import { extractYouTubeId } from '@/lib/utils';
import { Icon } from '../icons';
import { SmartLink } from '../SmartLink';

export function Hero({ hero }: { hero: SiteContent['hero'] }) {
  const showcase = hero.showcase;
  const customImage = ['/logo.png', '/studio-cover.webp'].includes(showcase?.image) ? '' : showcase?.image;
  const videoId = extractYouTubeId(showcase?.videoUrl);
  const videoHref = videoId ? `https://www.youtube.com/watch?v=${videoId}` : showcase?.videoUrl;

  return (
    <section className="container hero" id="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        {hero.eyebrow ? <p className="eyebrow hero__eyebrow">{hero.eyebrow}</p> : null}
        <h1 id="hero-title">
          <span>{hero.title}</span>
          {hero.titleAccent ? <> <em>{hero.titleAccent}</em></> : null}
        </h1>
        <p className="hero__description">{hero.description}</p>
        <div className="hero__actions">
          <SmartLink href={siteHref(hero.primaryCta.href)} className="btn btn--accent">
            {hero.primaryCta.label} <Icon name="arrowUpRight" size={18} />
          </SmartLink>
          <SmartLink href={siteHref(hero.secondaryCta.href)} className="text-link">
            {hero.secondaryCta.label} <Icon name="arrowRight" size={18} />
          </SmartLink>
        </div>
      </div>

      <figure className="hero__figure">
        <div className="hero__visual">
          {customImage ? (
            <img src={customImage} width={1360} height={1020} alt="" fetchPriority="high" decoding="async" />
          ) : (
            <Image
              src="/alig-optical.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 92vw, (max-width: 1400px) 51vw, 734px"
              priority
              fetchPriority="high"
            />
          )}
          {videoHref ? (
            <SmartLink href={videoHref} className="btn hero__showreel">
              <Icon name="play" size={15} /> Showreel izle
            </SmartLink>
          ) : null}
        </div>
        {hero.availability ? (
          <figcaption className="hero__availability"><span aria-hidden="true" />{hero.availability}</figcaption>
        ) : null}
      </figure>
    </section>
  );
}
