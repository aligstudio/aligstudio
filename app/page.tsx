import { Clients } from '@/components/sections/Clients';
import { Contact } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Hero } from '@/components/sections/Hero';
import { Process } from '@/components/sections/Process';
import { Services } from '@/components/sections/Services';
import { Studio } from '@/components/sections/Studio';
import { Testimonials } from '@/components/sections/Testimonials';
import { Works } from '@/components/sections/Works';
import { Youtube } from '@/components/sections/Youtube';
import { Marquee } from '@/components/Marquee';
import { RevealObserver } from '@/components/RevealObserver';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getContent } from '@/lib/content';
import { serializeJsonLd, SITE_URL } from '@/lib/utils';

export const dynamic = 'force-static';
export const revalidate = 60;

export default async function HomePage() {
  const content = await getContent();
  const s = content.sections;
  const faqItems = s.showFaq
    ? content.faq.items.filter((item) => item.question.trim() && item.answer.trim())
    : [];
  const faqSchema = faqItems.length ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': SITE_URL + '/#sss',
    mainEntity: faqItems.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }))
  } : null;

  return (
    <>
      <RevealObserver />
      <SiteHeader content={content} />
      <main id="main" tabIndex={-1}>
        {faqSchema ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }} />
        ) : null}
        <Hero hero={content.hero} />
        {s.showMarquee ? <Marquee items={content.marquee} /> : null}
        {s.showWorks ? <Works works={content.works} /> : null}
        {s.showServices ? <Services services={content.services} /> : null}
        {s.showAbout ? <Studio about={content.about} /> : null}
        {s.showProcess ? <Process process={content.process} /> : null}
        {s.showClients ? <Clients clients={content.clients} works={content.works.items} /> : null}
        {s.showTestimonials ? <Testimonials testimonials={content.testimonials} /> : null}
        {s.showYoutube ? <Youtube youtube={content.youtube} /> : null}
        {faqItems.length ? <Faq faq={{ ...content.faq, items: faqItems }} /> : null}
        {s.showContact ? <Contact contact={content.contact} /> : null}
      </main>
      <SiteFooter content={content} />
    </>
  );
}
