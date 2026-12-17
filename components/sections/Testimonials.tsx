import type { SiteContent } from '@/lib/types';
import { SectionHead } from '../SectionHead';

export function Testimonials({ testimonials }: { testimonials: SiteContent['testimonials'] }) {
  const quotes = testimonials.items.filter((item) => item.quote.trim());
  if (quotes.length === 0) return null;

  return (
    <section className="section testimonials" id="musteri-yorumlari">
      <div className="container">
        <SectionHead
          eyebrow={testimonials.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '')}
          title={testimonials.title}
        />

        <div className="testimonials__grid">
          {quotes.map((item, index) => (
            <figure className="testimonial" key={index}>
              <blockquote>{item.quote}</blockquote>
              {item.name || item.role ? (
                <figcaption>
                  {item.name ? <strong>{item.name}</strong> : null}
                  {item.role ? <span>{item.role}</span> : null}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
