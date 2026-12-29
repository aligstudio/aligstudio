import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BriefForm } from '@/components/BriefForm';
import { ContactForm } from '@/components/ContactForm';
import { SmartLink } from '@/components/SmartLink';
import { Faq } from '@/components/sections/Faq';
import { Icon } from '@/components/icons';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { serviceEntries } from '@/lib/services';
import { serializeJsonLd, SITE_URL, workSlug } from '@/lib/utils';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return pageMetadata(content, { title: 'İletişim', description: content.contact.description, path: '/iletisim' });
}

export default async function ContactPage() {
  const { contact, sections, services, works, faq } = await getContent();
  const serviceChoices = serviceEntries(services.items).map(({ service, id }) => ({ id, label: service.title }));
  const projectChoices = works.items.map((item, index) => ({ id: workSlug(item, index, works.items), label: item.title }));
  const faqItems = sections.showFaq ? faq.items.filter(({ question, answer }) => question.trim() && answer.trim()) : [];

  return (
    <main id="main" tabIndex={-1}>
      {faqItems.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': SITE_URL + '/iletisim#sss',
          mainEntity: faqItems.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer }
          }))
        }) }} />
      ) : null}
      <section className="container contact-layout" id="iletisim">
        <header className="page-intro">
          <p className="eyebrow">İletişim</p>
          <h1>{contact.title}</h1>
          <p>{contact.description}</p>
          <div className="contact-links">
            {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email} <Icon name="arrowUpRight" size={16} /></a> : null}
            {contact.whatsapp ? <SmartLink href={contact.whatsapp}><Icon name="whatsapp" size={20} /> WhatsApp ile yaz <Icon name="arrowUpRight" size={16} /></SmartLink> : null}
            {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a> : null}
            {contact.location ? <p><Icon name="pin" size={17} /> {contact.location}</p> : null}
          </div>
        </header>

        <Suspense fallback={<ContactForm contact={contact} />}>
          <BriefForm contact={contact} services={serviceChoices} projects={projectChoices} />
        </Suspense>
      </section>
      {faqItems.length ? <Faq faq={{ ...faq, items: faqItems }} /> : null}
    </main>
  );
}
