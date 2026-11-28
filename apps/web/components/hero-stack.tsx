import { Database, Globe, Server, ArrowRight } from './icons';

type Node = { name: string; detail: string };
type Tier = {
  code: string;
  name: string;
  protocol: string;
  icon: typeof Globe;
  nodes: Node[];
};

const tiers: Tier[] = [
  {
    code: '01',
    name: 'Client layer',
    protocol: 'HTTPS',
    icon: Globe,
    nodes: [
      { name: 'Web app', detail: 'React · Next.js' },
      { name: 'Android', detail: 'Mobile client' },
    ],
  },
  {
    code: '02',
    name: 'Service layer',
    protocol: 'REST',
    icon: Server,
    nodes: [{ name: 'Node.js · NestJS', detail: 'Typed API · guards · jobs' }],
  },
  {
    code: '03',
    name: 'Data layer',
    protocol: 'SQL / ODM',
    icon: Database,
    nodes: [
      { name: 'PostgreSQL', detail: 'Relational · migrations' },
      { name: 'MongoDB', detail: 'Documents · ODM' },
    ],
  },
];

/** The hero's reference stack, drawn as a delivery pipeline from client to data. */
export function HeroStack() {
  return (
    <aside className="hero-stack" aria-label="Reference technology stack">
      <div className="hero-stack__head">
        <span className="hero-stack__label">
          <span className="hero-stack__label-dot" aria-hidden="true" />
          Reference architecture
        </span>
        <span className="hero-stack__status">Standard build</span>
      </div>

      <ol className="hero-stack__flow">
        {tiers.map((tier) => {
          const Icon = tier.icon;

          return (
            <li className="hero-stack__tier" key={tier.code}>
              <span className="hero-stack__icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div className="hero-stack__body">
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
              </div>
            </li>
          );
        })}
      </ol>

      <div className="hero-stack__foot">
        <span>Typed end to end</span>
        <span className="hero-stack__route">
          Web <ArrowRight size={12} /> API <ArrowRight size={12} /> Data
        </span>
      </div>
    </aside>
  );
}
