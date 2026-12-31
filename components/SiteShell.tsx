import type { ReactNode } from 'react';
import type { SiteContent } from '@/lib/types';
import { CookieConsent } from './CookieConsent';
import { RevealObserver } from './RevealObserver';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function SiteShell({ content, children }: { content: SiteContent; children: ReactNode }) {
  return (
    <div className="site">
      <SiteHeader content={content} />
      {children}
      <SiteFooter content={content} />
      <CookieConsent />
      <div id="site-navigation-status" role="status" />
      <RevealObserver />
    </div>
  );
}
