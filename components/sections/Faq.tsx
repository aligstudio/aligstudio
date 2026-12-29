import type { SiteContent } from '@/lib/types';
import { Icon } from '../icons';

export function Faq({ faq }: { faq: SiteContent['faq'] }) {
  const items = faq.items.filter(({ question, answer }) => question.trim() && answer.trim());
  if (!items.length) return null;

  return (
    <section className="section section--tinted" id="sss" aria-labelledby="faq-title">
      <div className="container service-split">
        <header>
          <h2 id="faq-title">{faq.title}</h2>
          {faq.description ? <p>{faq.description}</p> : null}
        </header>
        <div className="faq-list">
          {items.map(({ question, answer }, index) => (
            <details key={index}>
              <summary>{question} <Icon name="chevronDown" size={20} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
