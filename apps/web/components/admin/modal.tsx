'use client';

import { useEffect, type ReactNode } from 'react';
import { Close } from '../icons';

type Size = 'sm' | 'md' | 'lg';

const SIZE_CLASS: Record<Size, string> = {
  sm: 'w-[min(26rem,100%)]',
  md: 'w-[min(46rem,100%)]',
  lg: 'w-[min(56rem,100%)]',
};

type Props = {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: Size;
  labelledBy?: string;
};

/**
 * Shared admin modal: backdrop click and Escape close it, head/body/foot
 * layout, three sizes. All admin dialogs should use this so their design
 * stays identical.
 */
export function AdminModal({ title, subtitle, onClose, children, footer, size = 'md', labelledBy }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="dialog-backdrop fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-overlay p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`dialog m-auto flex max-h-[92dvh] w-[min(46rem,100%)] flex-col rounded-lg border border-line bg-surface shadow-[var(--shadow-md)] ${SIZE_CLASS[size]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-[1.15rem] py-4">
          <div>
            <h2 className="text-[1.0625rem] tracking-[-0.02em]" id={labelledBy}>
              {title}
            </h2>
            {subtitle ? <p className="mt-[0.2rem] text-[13px] text-fg-3">{subtitle}</p> : null}
          </div>
          <button type="button" className="icon-btn h-8 w-8" aria-label="Close dialog" onClick={onClose}>
            <Close size={16} />
          </button>
        </header>
        <div className="grid flex-1 content-start gap-4 overflow-y-auto p-[1.15rem]">{children}</div>
        {footer ? (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2 px-[1.15rem] py-[0.85rem]">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
