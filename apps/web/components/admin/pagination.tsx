'use client';

import { ChevronLeft, ChevronRight } from '../icons';

export type PageData<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

export function AdminPagination({
  data,
  label,
  loading = false,
  onPageChange,
}: {
  data: Pick<PageData<unknown>, 'total' | 'page' | 'pageCount'>;
  label: string;
  loading?: boolean;
  onPageChange: (page: number) => void;
}) {
  if (data.total <= 10) return null;

  return (
    <nav className="pagination" aria-label={`${label} pages`}>
      <span>
        Page {data.page} of {data.pageCount} · {data.total} {label}
      </span>
      <div className="pagination__buttons">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous page"
          disabled={data.page <= 1 || loading}
          onClick={() => onPageChange(Math.max(1, data.page - 1))}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next page"
          disabled={data.page >= data.pageCount || loading}
          onClick={() => onPageChange(data.page + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
