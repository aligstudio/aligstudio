'use client';

import { useState } from 'react';
import type { WorkItem } from '@/lib/types';
import { workSlug } from '@/lib/utils';
import { WorkCard } from './WorkCard';

export function WorksExplorer({
  items,
  filterAllLabel = 'Tümü'
}: {
  items: WorkItem[];
  filterAllLabel?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const categories = new Map<string, number>();
  const projects = items.map((item, index) => {
    const category = item.category.trim();
    if (category) categories.set(category, (categories.get(category) ?? 0) + 1);
    return { item, category, slug: workSlug(item, index, items) };
  });
  const filters = [
    { category: null, label: filterAllLabel || 'Tümü', count: items.length },
    ...Array.from(categories, ([name, count]) => ({ category: name, label: name, count }))
  ];
  const selected = activeCategory && categories.has(activeCategory) ? activeCategory : null;
  const visibleProjects = selected === null
    ? projects
    : projects.filter(({ category }) => category === selected);

  return (
    <div className="works-explorer">
      {items.length > 4 && categories.size > 1 ? (
        <div className="works-toolbar">
          <div className="works-filter" role="group" aria-label="Çalışma kategorileri">
            {filters.map(({ category, label, count }) => (
              <button
                key={category === null ? 'all-projects' : `category-${category}`}
                type="button"
                aria-pressed={selected === category}
                aria-controls="portfolio-projects"
                className="works-filter__btn"
                onClick={() => setActiveCategory(category)}
              >
                {label} <small>{count}</small>
              </button>
            ))}
          </div>
          <p className="portfolio-count" role="status">{visibleProjects.length} proje</p>
        </div>
      ) : null}
      {projects.length > 0 ? (
        <div className="works__grid" id="portfolio-projects">
          {visibleProjects.map(({ item, slug }) => (
            <WorkCard item={item} slug={slug} key={slug} />
          ))}
        </div>
      ) : (
        <p className="portfolio-empty">Henüz bir çalışma yayımlanmadı.</p>
      )}
    </div>
  );
}
