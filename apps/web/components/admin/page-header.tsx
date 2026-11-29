import type { ReactNode } from 'react';
import { Plus } from '../icons';

type PageHeaderProps = {
  title: ReactNode;
  description: ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  actions?: ReactNode;
  className?: string;
};

const primaryActionClassName = [
  'inline-flex min-h-[2rem] cursor-pointer items-center justify-center gap-[0.6rem]',
  'whitespace-nowrap rounded-(--radius) border border-accent-fill bg-accent-fill px-4',
  'text-sm font-medium leading-none tracking-[0.005em] text-accent-contrast',
  'transition-[background-color,border-color,color,transform] duration-150 ease-(--ease)',
  'hover:border-[color-mix(in_oklab,var(--accent-fill)_88%,black)]',
  'hover:bg-[color-mix(in_oklab,var(--accent-fill)_88%,black)] active:translate-y-px',
  'dark:hover:border-accent-bright dark:hover:bg-accent-bright',
  '[&_svg]:h-4 [&_svg]:w-4 [&_svg]:transition-transform',
].join(' ');

export function PageHeader({
  title,
  description,
  primaryAction,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={`mb-6 flex flex-wrap items-end justify-between gap-4 ${className ?? ''}`}>
      <div>
        <h1 className="text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.05] tracking-[-0.03em]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-[62ch] text-sm text-fg-3">{description}</p>
      </div>
      {primaryAction || actions ? (
        <div className="flex items-center gap-2">
          {primaryAction ? (
            <button type="button" className={primaryActionClassName} onClick={primaryAction.onClick}>
              <Plus size={16} />
              {primaryAction.label}
            </button>
          ) : null}
          {actions}
        </div>
      ) : null}
    </header>
  );
}
