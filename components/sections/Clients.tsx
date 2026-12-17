import type { SiteContent, WorkItem } from '@/lib/types';
import { workSlug } from '@/lib/utils';
import { Icon } from '../icons';
import { SmartLink } from '../SmartLink';

export function Clients({
  clients,
  works
}: {
  clients: SiteContent['clients'];
  works: WorkItem[];
}) {
  const partners = clients.items.filter((item) => item.name.trim());
  if (partners.length === 0) return null;

  return (
    <section className="section clients-section" id="referanslar" aria-labelledby="clients-title">
      <div className="container">
        <h2 id="clients-title">{clients.eyebrow || 'İş birlikleri'}</h2>
        <ul className="clients-list">
          {partners.map((item, index) => {
            const matches = works
              .map((work, workIndex) => ({ work, workIndex }))
              .filter(({ work }) =>
                work.title.trim().toLocaleLowerCase('tr-TR') === item.name.trim().toLocaleLowerCase('tr-TR')
              );
            const match = matches.length === 1 ? matches[0] : undefined;
            const projectPath = match ? '/calismalar/' + workSlug(match.work, match.workIndex, works) : '';
            const href = item.url || projectPath;
            const details = (
              <div className="client-card__copy">
                <h3>{item.name}</h3>
                {item.category ? <p>{item.category}</p> : null}
              </div>
            );

            return (
              <li key={index}>
                {href ? (
                  <SmartLink href={href} className="client-card">
                    {details}
                    <span className="client-card__arrow">
                      <Icon name="arrowUpRight" size={19} />
                    </span>
                  </SmartLink>
                ) : (
                  <div className="client-card">{details}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
