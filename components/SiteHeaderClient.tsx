'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { SiteContent } from '@/lib/types';
import { safeHref } from '@/lib/utils';
import { Icon } from './icons';
import { SmartLink } from './SmartLink';

export function SiteHeaderClient({
  brand,
  nav,
  header,
  contact
}: Pick<SiteContent, 'brand' | 'nav' | 'header'> & {
  contact: Pick<SiteContent['contact'], 'email' | 'whatsapp' | 'location'>;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    document.body.classList.add('menu-open');
    const outside = Array.from(document.querySelectorAll<HTMLElement>(
      'main, .site-footer, .skip-link, .cookie-bar, .whatsapp-shortcut'
    )).filter((element) => !element.inert);
    outside.forEach((element) => { element.inert = true; });
    menuRef.current?.querySelector<HTMLElement>('nav a')?.focus({ preventScroll: true });
    const desktop = window.matchMedia('(min-width: 821px)');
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
    href.startsWith('/') &&
    !href.includes('#') &&
    (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)));

  const brandSub = brand.tagline || brand.name.replace(brand.logoText, '').trim();
  const ctaHref = safeHref(header?.ctaHref, '/#iletisim');

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
        <div className="container site-header__inner">
          <Link href="/" className="brand" aria-label={`${brand.name} ana sayfa`} onClick={() => setOpen(false)}>
            {brand.logoImage ? (
              <>
                <img
                  src={brand.logoImage === '/logo.png' ? '/logo-small.webp' : brand.logoImage}
                  alt=""
                  className="brand__image"
                  {...(brand.logoImage === '/logo.png' ? { width: 38, height: 38 } : {})}
                />
                {brand.logoImage === '/logo.png' ? (
                  <span className="brand__name">{brand.name}</span>
                ) : null}
              </>
            ) : (
              <>
                <span className="brand__mark" aria-hidden="true">
                  <Icon name="spark" size={17} strokeWidth={1.9} />
                </span>
                <span className="brand__word">
                  <strong>{brand.logoText}</strong>
                  {brandSub ? <small>{brandSub}</small> : null}
                </span>
              </>
            )}
          </Link>

          <nav className="site-nav" aria-label="Ana menü">
            {nav.map((item, index) => {
              const href = safeHref(item.href, '/');
              return (
                <Link
                  key={`${item.label}-${href}-${index}`}
                  href={href}
                  className={isActive(href) ? 'is-active' : undefined}
                  aria-current={isActive(href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="site-header__actions">
            <Link href={ctaHref} className="btn btn--accent btn--sm header-cta" onClick={() => setOpen(false)}>
              {header?.ctaLabel || 'Başlayalım'} <Icon name="arrowUpRight" size={15} />
            </Link>
            <button
              type="button"
              ref={toggleRef}
              className="menu-toggle"
              aria-controls="mobile-navigation"
              aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-navigation" ref={menuRef} className={`mobile-menu ${open ? 'is-open' : ''}`} inert={!open}>
        <div className="mobile-menu__inner">
          <p className="eyebrow">
            <i aria-hidden="true" /> {header?.mobileTitle || 'Menü'}
          </p>
          <nav aria-label="Mobil menü">
            {nav.map((item, index) => {
              const href = safeHref(item.href, '/');
              return (
                <Link
                  key={`${item.label}-${href}-${index}`}
                  href={href}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                  <Icon name="arrowUpRight" size={20} />
                </Link>
              );
            })}
          </nav>
          <div className="mobile-menu__foot">
            <Link
              href={ctaHref}
              className="btn btn--accent btn--lg mobile-menu__cta"
              onClick={() => setOpen(false)}
            >
              {header?.mobileCtaLabel || 'Projeni anlat'} <Icon name="arrowUpRight" size={16} />
            </Link>
            <a href={safeHref(`mailto:${contact.email}`, '#')} className="mobile-menu__mail">
              {contact.email}
            </a>
            {contact.whatsapp ? (
              <SmartLink
                href={contact.whatsapp}
                className="mobile-menu__whatsapp"
                onClick={() => setOpen(false)}
              >
                <Icon name="whatsapp" size={18} /> WhatsApp ile yaz
              </SmartLink>
            ) : null}
            {contact.location ? <p>{contact.location}</p> : null}
          </div>
        </div>
      </div>
    </>
  );
}
