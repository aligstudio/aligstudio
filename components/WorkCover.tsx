import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { WorkItem } from '@/lib/types';
import { initials } from '@/lib/utils';

const portfolioCovers = new Map([
  ['asosyal-geyik', '/works/asosyal-geyik.webp'],
  ['sarac-elektrik-elektronik', '/works/sarac-elektrik-elektronik.webp']
]);

export function workCoverSource(item: WorkItem, slug: string) {
  return item.image || portfolioCovers.get(slug);
}

export function WorkCover({
  item,
  slug,
  priority = false,
  sizes = '(max-width: 760px) 94vw, (max-width: 1350px) 46vw, 640px'
}: {
  item: WorkItem;
  slug: string;
  priority?: boolean;
  sizes?: string;
}) {
  const source = workCoverSource(item, slug);

  return (
    <div
      className="work-cover"
      style={{ '--work-accent': item.accent } as CSSProperties}
      aria-hidden="true"
    >
      {source && source === portfolioCovers.get(slug) ? (
        <Image src={source} alt="" fill sizes={sizes} priority={priority} />
      ) : source ? (
        <img
          src={source}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
        />
      ) : (
        <span className="work-cover__initials">{initials(item.title)}</span>
      )}
    </div>
  );
}
