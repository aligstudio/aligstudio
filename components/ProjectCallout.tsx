import Link from 'next/link';
import type { SiteContent } from '@/lib/types';
import { Icon } from './icons';

export function ProjectCallout({ contact, showFaq = false }: {
  contact: SiteContent['contact'];
  showFaq?: boolean;
}) {
  return (
    <section className="project-callout" id="iletisim" aria-labelledby="project-callout-title">
      <div className="container project-callout__inner">
        <div>
          <h2 id="project-callout-title">Bir fikrin mi var?</h2>
          <p>İhtiyacını anlat, birlikte nasıl hayata geçireceğimizi konuşalım.</p>
        </div>
        <div className="project-callout__actions">
          <Link href="/iletisim" className="btn btn--paper">
            Projeni anlat <Icon name="arrowUpRight" size={18} />
          </Link>
          {showFaq ? <Link id="sss" className="text-link" href="/iletisim#sss">Sık sorulan sorular <Icon name="arrowUpRight" size={16} /></Link> : null}
          {!showFaq && contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
        </div>
      </div>
    </section>
  );
}
