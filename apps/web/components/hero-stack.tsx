type Node = { name: string; detail: string };
type Tier = { code: string; name: string; protocol: string; nodes: Node[] };

const tiers: Tier[] = [
  {
    code: '01',
    name: 'Clients',
    protocol: 'HTTPS',
    nodes: [
      { name: 'Web app', detail: 'React · Next.js' },
      { name: 'Android', detail: 'Mobile client' },
    ],
  },
  {
    code: '02',
    name: 'Service',
    protocol: 'REST',
    nodes: [{ name: 'Node.js · NestJS', detail: 'Typed API · guards · jobs' }],
  },
  {
    code: '03',
    name: 'Data',
    protocol: 'Drivers',
    nodes: [
      { name: 'MongoDB', detail: 'Documents · ODM' },
      { name: 'PostgreSQL', detail: 'Relational · migrations' },
    ],
  },
];

/** The hero's reference stack, drawn top-to-bottom as a delivery pipeline. */
export function HeroStack() {
  return (
    <aside className="hero-stack" aria-label="Reference technology stack">
      <div className="hero-stack__head">
        <span>Reference stack</span>
        <span className="hero-stack__status">Standard build</span>
      </div>

      <ol className="hero-stack__flow">
        {tiers.map((tier) => (
          <li className="hero-stack__tier" key={tier.name}>
            <span className="hero-stack__marker" aria-hidden="true" />
            <div className="hero-stack__meta">
              <span className="hero-stack__code">{tier.code}</span>
              <span className="hero-stack__name">{tier.name}</span>
              <span className="hero-stack__protocol">{tier.protocol}</span>
            </div>
            <div className="hero-stack__nodes">
              {tier.nodes.map((node) => (
                <div className="hero-stack__node" key={node.name}>
                  <span className="hero-stack__node-name">{node.name}</span>
                  <span className="hero-stack__node-detail">{node.detail}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="hero-stack__foot">
        <span>Typed end to end</span>
        <span aria-hidden="true">Web → API → Data</span>
      </div>
    </aside>
  );
}
