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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-[0.6rem] border-b border-deep-line pb-[0.85rem] font-mono text-[9px] uppercase tracking-[0.14em] text-deep-fg-2">
        <span className="inline-flex items-center gap-2">
          <span className="h-[5px] w-[5px] rounded-full bg-accent-bright" aria-hidden="true" />
          Reference architecture
        </span>
        <span className="hero-stack__status">Full-lifecycle delivery</span>
      </div>

      <ol className="mt-[0.9rem] grid list-none gap-[0.4rem] p-0">
        {tiers.map((tier) => {
          const Icon = tier.icon;

          return (
            <li className="hero-stack__tier" key={tier.code}>
              <span className="hero-stack__icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div className="grid min-w-0 content-center gap-[0.35rem]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9px] tracking-[0.1em] text-accent-bright">{tier.code}</span>
                  <span className="text-sm font-medium leading-[1.2] tracking-[-0.01em]">{tier.name}</span>
                  <span className="ml-auto rounded-[3px] border border-deep-line px-[0.35rem] py-[0.15rem] font-mono text-[9px] tracking-[0.08em] text-deep-fg-2">{tier.protocol}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {tier.nodes.map((node) => (
                    <div className="grid min-w-0 rounded-[5px] border border-deep-line bg-white/[0.03] px-[0.45rem] py-[0.25rem]" key={node.name}>
                      <span className="truncate text-xs leading-[1.2]">{node.name}</span>
                      <span className="truncate font-mono text-[9px] leading-[1.3] text-deep-fg-2">{node.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-[0.9rem] flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-deep-line pt-[0.7rem] font-mono text-[9px] uppercase tracking-[0.1em] text-deep-fg-2">
        <span>Typed end to end · Production grade</span>
        <span className="inline-flex items-center gap-[0.3rem] text-deep-fg [&_svg]:h-[0.7rem] [&_svg]:w-[0.7rem] [&_svg]:text-accent-bright">
          Build <ArrowRight size={12} /> Test <ArrowRight size={12} /> Deploy{' '}
          <ArrowRight size={12} /> Support
        </span>
      </div>
    </aside>
  );
}
