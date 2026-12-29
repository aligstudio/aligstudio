import type { SiteContent } from './types';

export function siteHref(href: string) {
  switch (href) {
    case '#iletisim':
    case '/#iletisim':
      return '/iletisim';
    case '/#studyo':
      return '/studyo';
    case '/#sss':
      return '/iletisim#sss';
    default:
      return href;
  }
}

export function siteNavigation(nav: SiteContent['nav']) {
  return nav.map(({ label, href }) => ({ label, href: siteHref(href) }));
}
