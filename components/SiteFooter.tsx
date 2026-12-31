import { SiteLink } from './SiteLink';
import type { SiteContent } from '@/lib/types';
import { siteNavigation } from '@/lib/site-navigation';
import { Brand } from './Brand';
import { Icon } from './icons';
import { SmartLink } from './SmartLink';

export function SiteFooter({ content }: { content: SiteContent }) {
  const { brand, footer, contact, social } = content;
  const socialLinks = social.filter((item) => item.url);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__identity">
            <Brand brand={brand} />
            {footer.note ? <p>{footer.note}</p> : null}
          </div>

          <nav className="site-footer__column" aria-label="Alt menü">
            <h2>{footer.menuTitle || 'Menü'}</h2>
            {siteNavigation(content).map(({ href, label }, index) => (
              <SmartLink key={`${href}-${index}`} href={href}>{label}</SmartLink>
            ))}
          </nav>

          <div className="site-footer__column">
            <h2>{footer.studioTitle || 'Stüdyo'}</h2>
            {contact.location ? <p>{contact.location}</p> : null}
            {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}
            {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a> : null}
            {contact.whatsapp ? <SmartLink href={contact.whatsapp}>WhatsApp <Icon name="arrowUpRight" size={15} /></SmartLink> : null}
          </div>

          {socialLinks.length ? (
            <div className="site-footer__column">
              <h2>{footer.socialTitle || 'Sosyal'}</h2>
              {socialLinks.map(({ platform, url }, index) => (
                <SmartLink key={`${url}-${index}`} href={url}>{platform} <Icon name="arrowUpRight" size={15} /></SmartLink>
              ))}
            </div>
          ) : null}
        </div>

        <div className="site-footer__bottom">
          <p>{footer.copyright}</p>
          <nav aria-label="Yasal bilgiler">
            <SiteLink href="/kvkk">KVKK Aydınlatma Metni</SiteLink>
            <SiteLink href="/gizlilik">Gizlilik ve Çerez Politikası</SiteLink>
          </nav>
          <a href="#top">{footer.backToTopLabel || 'Yukarı çık'} <Icon name="arrowUp" size={15} /></a>
        </div>
      </div>
    </footer>
  );
}
