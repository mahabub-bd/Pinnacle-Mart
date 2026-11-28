import { stackGroups } from '@/lib/stack';

export function TechBand() {
  return (
    <section className="tech-band" aria-labelledby="tech-title">
      <div className="container tech-band__grid">
        <div>
          <p className="eyebrow" id="tech-title">
            Technology
          </p>
          <h2 className="tech-band__title">The stack we work in.</h2>
          <p className="tech-band__note">
            Chosen per problem, not per fashion. These are the tools we ship, hand over and
            support.
          </p>
        </div>

        <dl className="tech-groups">
          {stackGroups.map((group) => (
            <div className="tech-group" key={group.label}>
              <dt>{group.label}</dt>
              <dd>{group.items.join(' · ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
