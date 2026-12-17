import Link from 'next/link';
import type { SiteContent } from '@/lib/types';
import { safeHref } from '@/lib/utils';
import { Icon, socialIcon } from './icons';
import { SmartLink } from './SmartLink';

export function SiteFooter({ content }: { content: SiteContent }) {
  const { brand, footer, nav, contact, social } = content;
  const socialLinks = social.filter((item) => item.url);
  const emailHref = contact.email && safeHref('mailto:' + contact.email, '');
  const phoneHref = contact.phone && safeHref('tel:' + contact.phone.replace(/\s/g, ''), '');
  const whatsappHref = safeHref(contact.whatsapp, '');

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" className="brand" aria-label={brand.name + ' ana sayfa'}>
              {brand.logoImage ? (
                <img
                  src={brand.logoImage === '/logo.png' ? '/logo-small.webp' : brand.logoImage}
                  alt=""
                  className="brand__image"
                  {...(brand.logoImage === '/logo.png' ? { width: 38, height: 38 } : {})}
                />
              ) : (
                <span className="brand__mark"><Icon name="spark" size={17} /></span>
              )}
              {!brand.logoImage || brand.logoImage === '/logo.png' ? (
                <span className="brand__name">{brand.name}</span>
              ) : null}
            </Link>
            {footer.note ? <p className="site-footer__note">{footer.note}</p> : null}
            {footer.statusText ? (
              <p className="site-footer__status">
                <span className="status-dot" aria-hidden="true" /> {footer.statusText}
              </p>
            ) : null}
          </div>

          {nav.length ? (
            <nav className="site-footer__nav" aria-label="Alt menü">
              <h2>{footer.menuTitle || 'Menü'}</h2>
              {nav.map((item, index) => (
                <SmartLink key={index} href={item.href}>
                  {item.label}
                </SmartLink>
              ))}
            </nav>
          ) : null}

          {contact.location || emailHref || phoneHref || whatsappHref ? (
            <div className="site-footer__contact">
              <h2>{footer.studioTitle || 'Stüdyo'}</h2>
              {contact.location ? <p><Icon name="pin" size={16} /> {contact.location}</p> : null}
              {emailHref ? <a href={emailHref}><Icon name="mail" size={16} /> {contact.email}</a> : null}
              {phoneHref ? <a href={phoneHref}><Icon name="phone" size={16} /> {contact.phone}</a> : null}
              {whatsappHref ? (
                <SmartLink href={whatsappHref}><Icon name="whatsapp" size={17} /> WhatsApp</SmartLink>
              ) : null}
            </div>
          ) : null}

          {socialLinks.length ? (
            <div className="site-footer__social">
              <h2>{footer.socialTitle || 'Sosyal'}</h2>
              <div className="site-footer__socials">
                {socialLinks.map((item, index) => (
                  <SmartLink key={index} href={item.url} ariaLabel={item.platform}>
                    <Icon name={socialIcon(item.platform)} size={18} />
                  </SmartLink>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="site-footer__bottom">
          <div>
            <p>{footer.copyright}</p>
            <p>{footer.signatureText || 'Tasarım & kod'} {brand.logoText}</p>
          </div>
          <nav className="site-footer__legal" aria-label="Yasal bilgiler">
            <Link href="/kvkk">KVKK Aydınlatma Metni</Link>
            <Link href="/gizlilik">Gizlilik ve Çerez Politikası</Link>
          </nav>
          <a href="#top" className="site-footer__top-link">
            {footer.backToTopLabel || 'Yukarı çık'} <Icon name="arrowUp" size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
