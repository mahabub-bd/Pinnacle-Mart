import type { ReactNode } from 'react';

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong">
      <div className="flex min-h-64 items-center justify-center px-4 py-10 text-center">
        <p className="text-sm text-fg-3">{children}</p>
      </div>
    </div>
  );
}
