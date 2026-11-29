import type { Testimonial } from '@pinnacle/types';
import { Quote } from '@/components/icons';

function QuoteCard({ item }: { item: Testimonial }) {
  return (
    <div className="quote-side__item">
      <Quote size={18} style={{ color: 'var(--accent)', marginBottom: '0.5rem' }} />
      <p className="text-[0.9375rem] leading-[1.5] text-fg-2">{item.quote}</p>
      <footer className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-3">
        {item.author} · {item.company}
      </footer>
    </div>
  );
}

/**
 * Renders the featured lead testimonial alongside secondary client quotes and a
 * multi-column grid for any remaining published testimonials.
 */
export function TestimonialsSection({
  testimonials,
  eyebrow = 'In their words',
  title = 'What changes after launch.',
  headingId = 'voices-title',
}: {
  testimonials: Testimonial[];
  eyebrow?: string;
  title?: string;
  headingId?: string;
}) {
  const lead = testimonials[0];
  if (!lead) return null;

  const sideQuotes = testimonials.slice(1, 3);
  const moreQuotes = testimonials.slice(3);

  return (
    <section className="section" aria-labelledby={headingId}>
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="section-title" id={headingId}>
              {title}
            </h2>
          </div>
        </div>

        <div className="grid gap-8 min-[900px]:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] min-[900px]:gap-[clamp(2rem,5vw,4rem)]">
          <figure className="border-l-2 border-accent pl-[clamp(1.25rem,3vw,2rem)]">
            <blockquote className="max-w-[30ch] text-[clamp(1.5rem,3vw,2.35rem)] font-normal leading-[1.22] tracking-[-0.025em] before:content-['\201C'] before:text-accent after:content-['\201D'] after:text-accent">
              {lead.quote}
            </blockquote>
            <figcaption className="mt-[1.25rem] flex flex-wrap items-center gap-x-[0.6rem] gap-y-[0.35rem] text-sm text-fg-2 [&_strong]:font-medium [&_strong]:text-fg [&_span::before]:mr-[0.6rem] [&_span::before]:text-fg-3 [&_span::before]:content-['\b7']">
              <strong>{lead.author}</strong>
              <span>{lead.role}</span>
              <span>{lead.company}</span>
            </figcaption>
          </figure>

          {sideQuotes.length > 0 ? (
            <div className="grid content-start gap-6 border-t border-line pt-[1.25rem]">
              {sideQuotes.map((item) => (
                <QuoteCard item={item} key={item.id} />
              ))}
            </div>
          ) : null}
        </div>

        {moreQuotes.length > 0 ? (
          <div className="mt-[2.25rem] grid gap-x-8 gap-y-6 border-t border-line pt-8 min-[720px]:grid-cols-[repeat(3,minmax(0,1fr))]">
            {moreQuotes.map((item) => (
              <QuoteCard item={item} key={item.id} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
