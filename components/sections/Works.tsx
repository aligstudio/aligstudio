import type { SiteContent } from '@/lib/types';
import { workSlug } from '@/lib/utils';
import { Icon } from '../icons';
import { SectionHead } from '../SectionHead';
import { SmartLink } from '../SmartLink';
import { WorkCard } from '../WorkCard';

export function Works({ works }: { works: SiteContent['works'] }) {
  if (works.items.length === 0) return null;

  return (
    <section className="section works" id="calismalar">
      <div className="container">
        <SectionHead
          eyebrow={works.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '')}
          title={works.title}
          description={works.description}
          action={
            <SmartLink href="/calismalar" className="link-arrow">
              {works.allLinkLabel || 'Tüm çalışmalar'} <Icon name="arrowRight" size={16} />
            </SmartLink>
          }
        />

        <div className="works__grid">
          {works.items.slice(0, 4).map((item, index) => {
            const slug = workSlug(item, index, works.items);
            return <WorkCard item={item} slug={slug} heading="h3" key={slug} />;
          })}
        </div>
      </div>
    </section>
  );
}
