import { Cloud, Database, Globe, Server, Shield, Settings, ArrowRight } from './icons';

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
      { name: 'Web app', detail: 'React · Next.js · TypeScript' },
      { name: 'Android', detail: 'Mobile client · Kotlin' },
    ],
  },
  {
    code: '02',
    name: 'Service layer',
    protocol: 'REST',
    icon: Server,
    nodes: [
      { name: 'Node.js · NestJS', detail: 'Typed API · guards · jobs' },
      { name: 'Auth · Validation', detail: 'JWT · class-validator' },
    ],
  },
  {
    code: '03',
    name: 'Data layer',
    protocol: 'SQL / ODM',
    icon: Database,
    nodes: [
      { name: 'PostgreSQL', detail: 'Relational · migrations' },
      { name: 'MySQL', detail: 'Relational · legacy systems' },
      { name: 'MongoDB', detail: 'Documents · ODM' },
      { name: 'Redis', detail: 'Cache · queues' },
    ],
  },
  {
    code: '04',
    name: 'Infrastructure',
    protocol: 'Docker · CI',
    icon: Cloud,
    nodes: [
      { name: 'AWS', detail: 'S3 · EC2 · managed services' },
      { name: 'VPS', detail: 'Linux servers · deployments' },
      { name: 'Docker', detail: 'Containers · compose' },
    ],
  },
  {
    code: '05',
    name: 'Testing',
    protocol: 'Jest · E2E',
    icon: Shield,
    nodes: [
      { name: 'Unit · Integration', detail: 'Jest · supertest' },
      { name: 'E2E', detail: 'Critical flows · regression' },
    ],
  },
  {
    code: '06',
    name: 'Maintenance',
    protocol: 'Monitor · Support',
    icon: Settings,
    nodes: [
      { name: 'Monitoring', detail: 'Logs · alerts · health checks' },
      { name: 'Updates', detail: 'Patches · dependency upgrades' },
    ],
  },
];

/** The hero's reference stack, drawn as a delivery pipeline from client to data. */
export function HeroStack() {
  return (
    <aside className="hero-stack" aria-label="Reference architecture">
      <div className="hero-stack__head">
        <span className="hero-stack__label">
          <span className="hero-stack__label-dot" aria-hidden="true" />
          Reference architecture
        </span>
        <span className="hero-stack__status">Full-lifecycle delivery</span>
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
        <span>Typed end to end · Production grade</span>
        <span className="hero-stack__route">
          Build <ArrowRight size={12} /> Test <ArrowRight size={12} /> Deploy{' '}
          <ArrowRight size={12} /> Support
        </span>
      </div>
    </aside>
  );
}
