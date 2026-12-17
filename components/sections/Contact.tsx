import type { SiteContent } from '@/lib/types';
import { safeHref } from '@/lib/utils';
import { ContactForm } from '../ContactForm';
import { Icon } from '../icons';
import { SmartLink } from '../SmartLink';

export function Contact({ contact }: { contact: SiteContent['contact'] }) {
  const eyebrow = contact.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '');
  const emailHref = contact.email && safeHref('mailto:' + contact.email, '');
  const phoneHref = contact.phone && safeHref('tel:' + contact.phone.replace(/\s/g, ''), '');
  const whatsappHref = safeHref(contact.whatsapp, '');

  return (
    <section className="section contact" id="iletisim" aria-labelledby="contact-title">
      <div className="container contact__layout">
        <div className="contact__copy">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 className="contact__title" id="contact-title">{contact.title}</h2>
          <p className="contact__desc">{contact.description}</p>

          {emailHref || whatsappHref ? (
            <div className="contact__channels">
              {emailHref ? (
                <a href={emailHref} className="contact-channel">
                  <Icon name="mail" size={21} />
                  <span>
                    <strong>E-posta</strong>
                    <span>{contact.email}</span>
                  </span>
                  <Icon name="arrowUpRight" size={16} />
                </a>
              ) : null}
              {whatsappHref ? (
                <SmartLink href={whatsappHref} className="contact-channel" ariaLabel="WhatsApp ile yaz">
                  <Icon name="whatsapp" size={22} />
                  <span><strong>WhatsApp ile yaz</strong></span>
                  <Icon name="arrowUpRight" size={16} />
                </SmartLink>
              ) : null}
            </div>
          ) : null}

          <div className="contact__details">
            {contact.location ? <p><Icon name="pin" size={16} /> {contact.location}</p> : null}
            {phoneHref ? <a href={phoneHref}><Icon name="phone" size={16} /> {contact.phone}</a> : null}
          </div>

          {contact.responseBadge ? (
            <p className="contact__response">
              <span className="status-dot" aria-hidden="true" /> {contact.responseBadge}
            </p>
          ) : null}
        </div>

        <ContactForm contact={contact} />
      </div>
    </section>
  );
}
