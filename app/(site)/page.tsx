import { SiteLink } from '@/components/SiteLink';
import { Hero } from '@/components/sections/Hero';
import { WorkCard } from '@/components/WorkCard';
import { ProjectCallout } from '@/components/ProjectCallout';
import { Icon } from '@/components/icons';
import { getContent } from '@/lib/content';
import { serviceEntries } from '@/lib/services';
import { workSlug } from '@/lib/utils';

export const dynamic = 'force-static';
export const revalidate = 60;

export default async function HomePage() {
  const { hero, works, services, about, sections, contact, faq } = await getContent();
  const featured = works.items.slice(0, 2);
  const offerings = serviceEntries(services.items);
  const workHeading = works.title.trim() || 'Seçili işler.';
  const showFaq = sections.showFaq && faq.items.some(({ question, answer }) => question.trim() && answer.trim());

  return (
    <main id="main" tabIndex={-1}>
      <Hero hero={hero} />

      {sections.showWorks && featured.length ? (
        <section className="container section section--works" id="calismalar" aria-labelledby="selected-work">
          <header className="section-heading" id="referanslar" data-reveal>
            <h2 id="selected-work">
              {workHeading.endsWith('.') ? <>{workHeading.slice(0, -1)}<span className="blue">.</span></> : workHeading}
            </h2>
            <SiteLink href="/calismalar" className="text-link">
              {works.allLinkLabel} <Icon name="arrowUpRight" size={18} />
            </SiteLink>
          </header>
          <div className="works__grid">
            {featured.map((item, index) => {
              const slug = workSlug(item, index, works.items);
              return <WorkCard key={slug} item={item} slug={slug} heading="h3" />;
            })}
          </div>
        </section>
      ) : null}

      {sections.showServices && offerings.length ? (
        <section className="section section--tinted" id="hizmetler" aria-labelledby="home-services">
          <div className="container service-split">
            <header data-reveal>
              <p className="eyebrow">Hizmetler</p>
              <h2 id="home-services">{services.title}</h2>
              <p>{services.description}</p>
              <SiteLink href="/hizmetler" className="text-link">
                {services.allLinkLabel} <Icon name="arrowUpRight" size={18} />
              </SiteLink>
            </header>
            <ul className="service-links">
              {offerings.map(({ service, id }) => (
                <li key={id} data-reveal>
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

      {sections.showAbout ? (
        <section className="container section studio-teaser" id="studyo" aria-labelledby="studio-teaser-title">
          <div id="surec" data-reveal>
            <p className="eyebrow">Stüdyo · {contact.location.split(',')[0]}</p>
            <h2 id="studio-teaser-title">{about.title}</h2>
          </div>
          <div className="studio-teaser__body" data-reveal>
            <p>{about.description}</p>
            <SiteLink href="/studyo" className="text-link">
              Stüdyoyu tanı <Icon name="arrowUpRight" size={18} />
            </SiteLink>
          </div>
        </section>
      ) : null}

      {sections.showContact ? <ProjectCallout contact={contact} showFaq={showFaq} /> : null}
    </main>
  );
}
