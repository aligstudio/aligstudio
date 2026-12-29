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

export function siteNavigation({ nav, sections, faq }: Pick<SiteContent, 'nav' | 'sections' | 'faq'>) {
  const hasFaq = sections.showFaq && faq.items.some(({ question, answer }) => question.trim() && answer.trim());
  return nav
    .map(({ label, href }) => ({ label, href: siteHref(href) }))
    .filter(({ href }) => hasFaq || href !== '/iletisim#sss');
}
