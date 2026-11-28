/**
 * Capability stack shown on the home page. Each item carries the slug of its
 * logo in the `simple-icons` set; items without a slug render a letter tile
 * instead. The platform this site runs on is Next.js, NestJS and PostgreSQL;
 * MongoDB and Android are delivery capability from client work, not part of
 * this deployment.
 */
export type StackItem = {
  name: string;
  /** simple-icons export name, e.g. 'siReact', or custom icon key. */
  icon?: string;
  /** Brand color for light surfaces. */
  color: string;
  /** Brand color tuned for dark surfaces when light-mode hex needs higher luminance. */
  darkColor?: string;
};

export type StackGroup = {
  label: string;
  items: StackItem[];
  /** One-line explanation of what this group is used for. */
  note?: string;
};

export const stackGroups: StackGroup[] = [
  {
    label: 'Interface',
    items: [
      { name: 'React', icon: 'siReact', color: '#087EA4', darkColor: '#61DAFB' },
      { name: 'Next.js', icon: 'siNextdotjs', color: '#0F172A', darkColor: '#F1F5F9' },
      { name: 'TypeScript', icon: 'siTypescript', color: '#3178C6', darkColor: '#5BA3F5' },
      { name: 'JavaScript', icon: 'siJavascript', color: '#B48200', darkColor: '#F7DF1E' },
      { name: 'Tailwind CSS', icon: 'siTailwindcss', color: '#0891B2', darkColor: '#38BDF8' },
    ],
    note: 'Server-rendered, SEO-friendly front ends with full type safety from database to UI.',
  },
  {
    label: 'Services',
    items: [
      { name: 'Node.js', icon: 'siNodedotjs', color: '#3C873A', darkColor: '#68C25D' },
      { name: 'NestJS', icon: 'siNestjs', color: '#E0234E', darkColor: '#F44B73' },
      { name: 'Python', icon: 'siPython', color: '#3776AB', darkColor: '#4B8BBE' },
      { name: 'FastAPI', icon: 'siFastapi', color: '#009688', darkColor: '#26B5A8' },
    ],
    note: 'Typed REST APIs with guards, validation and background jobs.',
  },
  {
    label: 'Data',
    items: [
      { name: 'PostgreSQL', icon: 'siPostgresql', color: '#336791', darkColor: '#639CD9' },
      { name: 'MongoDB', icon: 'siMongodb', color: '#13AA52', darkColor: '#47A248' },
      { name: 'MySQL', icon: 'siMysql', color: '#00618A', darkColor: '#4DA1C9' },
      { name: 'Redis', icon: 'siRedis', color: '#DC382D', darkColor: '#FF5B4F' },
    ],
    note: 'Relational for structured products, documents for flexible ones, Redis for caching and queues.',
  },
  {
    label: 'Infrastructure',
    items: [
      { name: 'AWS', icon: 'aws', color: '#D97706', darkColor: '#FF9900' },
      { name: 'VPS', icon: 'vps', color: '#0284C7', darkColor: '#38BDF8' },
      { name: 'Docker', icon: 'siDocker', color: '#1D63ED', darkColor: '#38A3FF' },
      { name: 'S3 Storage', icon: 's3', color: '#15803D', darkColor: '#4ADE80' },
      { name: 'GitHub Actions', icon: 'siGithubactions', color: '#2088FF', darkColor: '#54A3FF' },
      { name: 'Linux', icon: 'siLinux', color: '#B45309', darkColor: '#FCC624' },
    ],
    note: 'Deployed to cloud or self-managed servers — whatever fits the budget and compliance needs.',
  },
  {
    label: 'Quality',
    items: [
      { name: 'Jest', icon: 'siJest', color: '#C21325', darkColor: '#EB5767' },
      { name: 'Supertest', icon: 'supertest', color: '#0D9488', darkColor: '#2DD4BF' },
      { name: 'Cypress', icon: 'siCypress', color: '#047857', darkColor: '#69D3A7' },
    ],
    note: 'Unit, integration and end-to-end coverage on critical flows before every handover.',
  },
  {
    label: 'Maintenance',
    items: [
      { name: 'Grafana', icon: 'siGrafana', color: '#EA580C', darkColor: '#F46800' },
      { name: 'Sentry', icon: 'siSentry', color: '#58478F', darkColor: '#9B87F5' },
      { name: 'Patches', icon: 'patches', color: '#059669', darkColor: '#34D399' },
    ],
    note: 'Health checks, log-based alerting and dependency upgrades after launch.',
  },
  {
    label: 'Mobile',
    items: [
      { name: 'Android', icon: 'siAndroid', color: '#16A34A', darkColor: '#3DDC84' },
      { name: 'Kotlin', icon: 'siKotlin', color: '#7F52FF', darkColor: '#A17FFF' },
    ],
    note: 'Native Android clients for teams that need the product in the field.',
  },
];
