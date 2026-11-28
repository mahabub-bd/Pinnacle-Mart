import type { ReactNode } from 'react';

export function PublishBadge({ published }: { published: boolean }) {
  return (
    <span className={`badge ${published ? 'badge--live' : 'badge--draft'}`}>
      {published ? 'Live' : 'Draft'}
    </span>
  );
}

export function Cell({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <>
      <p className="table__primary">{title}</p>
      {sub ? <p className="table__sub">{sub}</p> : null}
    </>
  );
}
