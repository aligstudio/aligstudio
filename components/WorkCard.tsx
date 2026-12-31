import { SiteLink } from './SiteLink';
import type { WorkItem } from '@/lib/types';
import { Icon } from './icons';
import { WorkCover } from './WorkCover';

export function WorkCard({ item, slug, heading: Heading = 'h2' }: {
  item: WorkItem;
  slug: string;
  heading?: 'h2' | 'h3';
}) {
  return (
    <SiteLink href={`/calismalar/${slug}`} className="work-card" data-reveal>
      <WorkCover item={item} slug={slug} />
      <div className="work-card__body">
        <p className="work-card__meta eyebrow">
          {[item.category, item.year].filter(Boolean).join(' · ')}
        </p>
        <Heading>{item.title}</Heading>
        <span className="work-card__arrow" aria-hidden="true"><Icon name="arrowUpRight" size={22} /></span>
      </div>
    </SiteLink>
  );
}
