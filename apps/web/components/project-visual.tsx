import type { Project } from '@pinnacle/types';

const palettes: Record<
  string,
  { bg: string; grid: string; line: string; accent: string; ink: string; muted: string }
> = {
  emerald: {
    bg: '#0a1f18',
    grid: '#153527',
    line: '#2b6a4e',
    accent: '#3ecf82',
    ink: '#dcefe3',
    muted: '#7ba894',
  },
  graphite: {
    bg: '#121817',
    grid: '#1d2825',
    line: '#39493f',
    accent: '#a9c0b2',
    ink: '#e2ebe6',
    muted: '#8a9c92',
  },
  moss: {
    bg: '#131d12',
    grid: '#233020',
    line: '#4a5c36',
    accent: '#b7d478',
    ink: '#e7edcf',
    muted: '#9aa87a',
  },
  signal: {
    bg: '#0b1a1a',
    grid: '#153030',
    line: '#275c5c',
    accent: '#5ed8cb',
    ink: '#d3eeeb',
    muted: '#84a9a5',
  },
};

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Trace = {
  d: string;
  nodes: { x: number; y: number; filled?: boolean }[];
  strong: boolean;
};

/**
 * Deterministic technical-drawing cover for a case study: circuit topography
 * plus a drawing-sheet title block. Seeded from the slug, so every project has
 * a stable, distinct cover without stock imagery.
 */
export function ProjectVisual({
  project,
}: {
  project: Pick<Project, 'slug' | 'palette' | 'year' | 'client' | 'industry'> & {
    imageUrl?: string | null;
  };
}) {
  const palette = palettes[project.palette] ?? palettes.emerald;

  if (project.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="block aspect-[8/5] h-auto w-full object-cover"
        src={project.imageUrl}
        alt={`${project.client} — ${project.industry} system, ${project.year}`}
        loading="lazy"
      />
    );
  }

  const random = mulberry32(hash(project.slug));

  const traces: Trace[] = [];
  const lanes = [96, 158, 220, 282, 344];

  for (let lane = 0; lane < lanes.length; lane += 1) {
    const y = lanes[lane] + Math.round(random() * 16);
    const x1 = 56 + Math.round(random() * 110);
    const x2 = x1 + 150 + Math.round(random() * 120);
    const dy = (random() > 0.5 ? 1 : -1) * (28 + Math.round(random() * 42));
    const x3 = Math.min(744, x2 + 130 + Math.round(random() * 90));
    const y2 = y + dy;

    traces.push({
      d: `M${x1} ${y} H${x2} V${y2} H${x3}`,
      nodes: [
        { x: x1, y },
        { x: x2, y: y2, filled: true },
        { x: x3, y: y2 },
      ],
      strong: lane % 2 === 0,
    });
  }

  const branches = [0, 2].map((lane) => {
    const middle = traces[lane].nodes[1];
    const down = middle.y + 40;
    return {
      d: `M${middle.x} ${middle.y} V${down} H${middle.x + 88}`,
      end: { x: middle.x + 88, y: down },
    };
  });

  return (
    <div className="relative overflow-hidden rounded-[inherit] after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(120%_90%_at_15%_0%,transparent_40%,rgba(0,0,0,0.22)_100%)] after:content-['']">
      <svg
        className="block h-auto w-full text-fg-3"
        viewBox="0 0 800 500"
        role="img"
        aria-label={`Schematic cover for ${project.client}, ${project.industry}, ${project.year}`}
      >
        <rect width="800" height="500" fill={palette.bg} />

        <g opacity="0.5">
          {Array.from({ length: 20 }, (_, i) => (
            <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="500" stroke={palette.grid} />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 40} x2="800" y2={i * 40} stroke={palette.grid} />
          ))}
        </g>

        {traces.map((trace, index) => (
          <g key={index} opacity={trace.strong ? 1 : 0.45}>
            <path
              d={trace.d}
              fill="none"
              stroke={trace.strong ? palette.accent : palette.line}
              strokeWidth={trace.strong ? 1.7 : 1.1}
              strokeLinecap="square"
            />
            {trace.nodes.map((node, nodeIndex) => (
              <circle
                key={nodeIndex}
                cx={node.x}
                cy={node.y}
                r={node.filled ? 4 : 5}
                fill={node.filled ? palette.accent : palette.bg}
                stroke={trace.strong ? palette.accent : palette.line}
                strokeWidth="1.6"
              />
            ))}
          </g>
        ))}

        {branches.map((branch, index) => (
          <g key={`branch-${index}`} opacity="0.4" stroke={palette.line} fill="none">
            <path d={branch.d} strokeWidth="1.1" strokeLinecap="square" />
            <rect
              x={branch.end.x - 3}
              y={branch.end.y - 3}
              width="6"
              height="6"
              fill={palette.line}
              stroke="none"
            />
          </g>
        ))}

        <g opacity="0.9">
          <line x1="40" y1="40" x2="64" y2="40" stroke={palette.muted} />
          <line x1="40" y1="40" x2="40" y2="64" stroke={palette.muted} />
          <line x1="760" y1="40" x2="736" y2="40" stroke={palette.muted} />
          <line x1="760" y1="40" x2="760" y2="64" stroke={palette.muted} />
        </g>

        {/* drawing-sheet title block */}
        <g>
          <rect x="40" y="392" width="720" height="74" fill="none" stroke={palette.line} />
          <line x1="470" y1="392" x2="470" y2="466" stroke={palette.line} />
          <line x1="628" y1="392" x2="628" y2="466" stroke={palette.line} />

          <text className="text-[17px] font-medium tracking-[-0.01em]" x="58" y="424" fill={palette.ink}>
            {project.client}
          </text>
          <text
            className="font-mono text-xs uppercase tracking-[0.16em]"
            x="58"
            y="446"
            fill={palette.muted}
            style={{ fontSize: '9px' }}
          >
            Pinnacle Mart · System record
          </text>

          <text
            className="font-mono text-xs uppercase tracking-[0.16em]"
            x="486"
            y="416"
            fill={palette.muted}
            style={{ fontSize: '8px' }}
          >
            Sector
          </text>
          <text
            className="text-[17px] font-medium tracking-[-0.01em]"
            x="486"
            y="435"
            fill={palette.ink}
            style={{ fontSize: '13px' }}
          >
            {project.industry}
          </text>
          <text
            className="font-mono text-xs uppercase tracking-[0.16em]"
            x="486"
            y="452"
            fill={palette.muted}
            style={{ fontSize: '8px' }}
          >
            In production
          </text>

          <text
            className="font-mono text-xs uppercase tracking-[0.16em]"
            x="644"
            y="416"
            fill={palette.muted}
            style={{ fontSize: '8px' }}
          >
            Year
          </text>
          <text
            className="text-[17px] font-medium tracking-[-0.01em]"
            x="644"
            y="439"
            fill={palette.ink}
            style={{ fontSize: '16px' }}
          >
            {project.year}
          </text>
        </g>
      </svg>
    </div>
  );
}
