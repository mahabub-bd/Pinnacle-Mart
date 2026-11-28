export type StackGroup = {
  label: string;
  items: string[];
};

/**
 * Capability stack shown on the home page. The platform this site runs on is
 * Next.js, NestJS and PostgreSQL; MongoDB and Android are delivery capability
 * from client work, not part of this deployment.
 */
export const stackGroups: StackGroup[] = [
  { label: 'Interface', items: ['React', 'Next.js', 'JavaScript', 'TypeScript'] },
  { label: 'Services', items: ['Node.js', 'NestJS'] },
  { label: 'Data', items: ['MongoDB', 'PostgreSQL', 'MySQL'] },
  { label: 'DevOps', items: ['Docker', 'CI/CD', 'Linux'] },
  { label: 'Mobile', items: ['Android'] },
];
