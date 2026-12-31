import { SiteLink } from './SiteLink';
import type { SiteContent } from '@/lib/types';
import { siteHref } from '@/lib/site-navigation';
import { SmartLink } from './SmartLink';
import { Icon } from './icons';

export function ProjectCallout({ contact, showFaq = false, callout }: {
  contact: SiteContent['contact'];
  showFaq?: boolean;
  callout?: Pick<SiteContent['works'], 'calloutText' | 'calloutCtaLabel' | 'calloutCtaHref'>;
}) {
  return (
    <section className="project-callout" id="iletisim" aria-labelledby="project-callout-title">
      <div className="container project-callout__inner" data-reveal>
        <div>
          <h2 id="project-callout-title">Bir fikrin mi var?</h2>
          <p>{callout?.calloutText || 'İhtiyacını anlat, birlikte nasıl hayata geçireceğimizi konuşalım.'}</p>
        </div>
        <div className="project-callout__actions">
          <SmartLink href={siteHref(callout?.calloutCtaHref || '/iletisim')} className="btn btn--paper">
            {callout?.calloutCtaLabel || 'Projeni anlat'} <Icon name="arrowUpRight" size={18} />
          </SmartLink>
          {showFaq ? <SiteLink id="sss" className="text-link" href="/iletisim#sss">Sık sorulan sorular <Icon name="arrowUpRight" size={16} /></SiteLink> : null}
          {!showFaq && contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
        </div>
      </div>
    </section>
  );
}
