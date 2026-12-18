import type { SiteContent } from '@/lib/types';

export function Process({ process }: { process: SiteContent['process'] }) {
  const steps = process.items.filter((step) => step.title.trim());
  if (steps.length === 0) return null;
  const eyebrow = process.eyebrow.replace(/^\d{1,2}\s*[—–-]\s*/, '');

  return (
    <section className="section process" id="surec" aria-labelledby="process-title">
      <div className="container process__layout">
        <header>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 className="process__title" id="process-title">{process.title}</h2>
          <p className="process__desc">{process.description}</p>
        </header>

        <ol className="process__steps" role="list">
          {steps.map((step, index) => (
            <li className="process-step" data-reveal="step" key={index}>
              <span className="process-step__index" aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                {step.description ? <p>{step.description}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
