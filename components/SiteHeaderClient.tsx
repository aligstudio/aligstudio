'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/lib/types';
import { Brand } from './Brand';
import { Icon } from './icons';
import { SmartLink } from './SmartLink';

export function SiteHeaderClient({
  brand,
  nav,
  header,
  contact
}: Pick<SiteContent, 'brand' | 'nav' | 'header'> & {
  contact: Pick<SiteContent['contact'], 'email' | 'whatsapp'>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    document.body.classList.add('menu-open');
    const outside = Array.from(document.querySelectorAll<HTMLElement>(
      'main, .site-footer, .skip-link, .cookie-bar'
    )).filter((element) => !element.inert);
    outside.forEach((element) => { element.inert = true; });
    menuRef.current?.querySelector<HTMLElement>('nav a')?.focus({ preventScroll: true });
    const desktop = window.matchMedia('(min-width: 881px)');
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    desktop.addEventListener('change', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('menu-open');
      outside.forEach((element) => { element.inert = false; });
      desktop.removeEventListener('change', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href.startsWith('/') && !href.includes('#') &&
    (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)));

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Brand brand={brand} onClick={() => setOpen(false)} />
        <nav className="site-nav" aria-label="Ana menü">
          {nav.map(({ label, href }, index) => (
            <SmartLink
              key={`${href}-${index}`}
              href={href}
              className={isActive(href) ? 'is-active' : undefined}
              ariaCurrent={isActive(href) ? 'page' : undefined}
            >
              {label}
            </SmartLink>
          ))}
        </nav>
        <SmartLink href={header.ctaHref} className="btn btn--ink header-cta" onClick={() => setOpen(false)}>
          {header.ctaLabel} <Icon name="arrowUpRight" size={16} />
        </SmartLink>
        <button
          type="button"
          ref={toggleRef}
          className="menu-toggle"
          aria-controls="mobile-navigation"
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true" /><span aria-hidden="true" />
        </button>
      </div>

      <div
        id="mobile-navigation"
        ref={menuRef}
        className="mobile-menu"
        data-open={open ? '' : undefined}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="container" aria-label="Mobil menü">
          {nav.map(({ label, href }, index) => (
            <SmartLink
              key={`${href}-${index}`}
              href={href}
              ariaCurrent={isActive(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label} <Icon name="arrowUpRight" size={20} />
            </SmartLink>
          ))}
          <div className="mobile-menu__foot">
            {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
            {contact.whatsapp ? <SmartLink href={contact.whatsapp}>WhatsApp <Icon name="arrowUpRight" size={15} /></SmartLink> : null}
            <SmartLink href={header.ctaHref} className="btn btn--accent" onClick={() => setOpen(false)}>
              {header.mobileCtaLabel} <Icon name="arrowUpRight" size={16} />
            </SmartLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
