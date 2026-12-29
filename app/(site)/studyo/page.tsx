import type { Metadata } from 'next';
import Image from 'next/image';
import { Icon } from '@/components/icons';
import { ProjectCallout } from '@/components/ProjectCallout';
import { SmartLink } from '@/components/SmartLink';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { extractYouTubeId, slugify, workSlug } from '@/lib/utils';
import { siteHref } from '@/lib/site-navigation';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return pageMetadata(content, { title: 'Stüdyo', description: content.about.description, path: '/studyo' });
}

export default async function StudioPage() {
  const { about, process, sections, youtube, clients, testimonials, contact, works } = await getContent();
  const videos = youtube.videos.flatMap((video) => {
    const id = extractYouTubeId(video.youtubeId);
    return id ? [{ ...video, id }] : [];
  });

  return (
    <main id="main" tabIndex={-1}>
      <section className="container section studio-intro">
        <div className="page-intro">
          <p className="eyebrow">Stüdyo · {contact.location.split(',')[0]}</p>
          <h1>{about.title}</h1>
          <p>{about.description}</p>
          <SmartLink className="text-link" href={siteHref(about.ctaHref)}>
            {about.ctaLabel || 'Neler yapıyoruz?'} <Icon name="arrowUpRight" size={18} />
          </SmartLink>
        </div>
        {about.image ? (
          <img className="studio-intro__image" src={about.image} alt="" width={720} height={640} decoding="async" />
        ) : (
          <Image className="studio-intro__image" src="/studio-desk.webp" alt="" width={720} height={640} sizes="(max-width: 760px) 92vw, 43vw" />
        )}
      </section>

      {sections.showProcess && process.items.length ? (
        <section className="section section--tinted" id="surec" aria-labelledby="process-title">
          <div className="container service-split">
            <header>
              <p className="eyebrow">Çalışma biçimimiz</p>
              <h2 id="process-title">{process.title}</h2>
              <p>{process.description}</p>
            </header>
            <ol className="studio-steps" role="list">
              {process.items.filter(({ title }) => title.trim()).map(({ title, description }, index) => (
                <li key={index} data-reveal>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {sections.showClients && clients.items.length ? (
        <section className="container section studio-clients" id="referanslar">
          <h2>Birlikte çalıştığımız markalar</h2>
          <ul className="tag-list">
            {clients.items.map(({ name, url }, index) => {
              const matches = works.items.flatMap((work, workIndex) =>
                slugify(work.title) === slugify(name) ? [workSlug(work, workIndex, works.items)] : []
              );
              const href = url || (matches.length === 1 ? `/calismalar/${matches[0]}` : '');
              return <li key={index}>{href ? <SmartLink href={href}>{name} <Icon name="arrowUpRight" size={14} /></SmartLink> : name}</li>;
            })}
          </ul>
        </section>
      ) : null}

      {sections.showTestimonials && testimonials.items.length ? (
        <section className="container section studio-clients">
          <h2>{testimonials.title}</h2>
          <div className="quote-grid">
            {testimonials.items.map(({ quote, name, role }, index) => (
              <figure key={index}><blockquote>{quote}</blockquote><figcaption>{[name, role].filter(Boolean).join(' · ')}</figcaption></figure>
            ))}
          </div>
        </section>
      ) : null}

      {sections.showYoutube && youtube.channelUrl ? (
        <section className="container section studio-video">
          <div>
            <p className="eyebrow">{youtube.handle || 'YouTube'}</p>
            <h2>{youtube.title}</h2>
            <p>{youtube.description}</p>
            <SmartLink href={youtube.channelUrl} className="text-link">{youtube.ctaLabel} <Icon name="arrowUpRight" size={18} /></SmartLink>
          </div>
          {videos.length ? (
            <ul className="service-links">
              {videos.map(({ id, title, duration }, index) => (
                <li key={`${id}-${index}`}>
                  <SmartLink href={`https://www.youtube.com/watch?v=${id}`}>
                    <Icon name="play" size={17} />
                    <span>{title}{duration ? <small>{duration}</small> : null}</span>
                    <Icon name="arrowUpRight" size={18} />
                  </SmartLink>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
      <ProjectCallout contact={contact} />
    </main>
  );
}
