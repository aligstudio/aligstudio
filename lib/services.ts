import type { ServiceItem } from './types';
import { slugify } from './utils';

export function serviceEntries(items: ServiceItem[]) {
  const services = items.filter((item) => item.title.trim());
  const baseIds = services.map((item) => slugify(item.title));
  const reservedIds = new Set(baseIds);
  const usedIds = new Set<string>();

  return services.map((service, index) => {
    const base = baseIds[index];
    let id = base;
    if (usedIds.has(id)) {
      let suffix = 2;
      do {
        id = base + '-' + suffix++;
      } while (reservedIds.has(id) || usedIds.has(id));
    }
    usedIds.add(id);
    return { service, id };
  });
}
