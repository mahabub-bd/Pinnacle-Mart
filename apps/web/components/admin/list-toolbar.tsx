'use client';

import type { ReactNode } from 'react';
import { Search } from '../icons';

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  placeholder: string;
  children?: ReactNode;
  resultCount?: { visible: number; total: number };
}

export function AdminListToolbar({
  search,
  onSearchChange,
  searchLabel,
  placeholder,
  children,
  resultCount,
}: Props) {
  const searchId = `admin-search-${searchLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <div className="mb-6 mt-4 flex flex-wrap items-center gap-4">
      {children}
      <div className="relative min-w-[14rem] max-w-[24rem] flex-1 [&_svg]:pointer-events-none [&_svg]:absolute [&_svg]:left-[0.65rem] [&_svg]:top-1/2 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:-translate-y-1/2 [&_svg]:text-fg-3">
        <Search size={16} />
        <label className="sr-only" htmlFor={searchId}>
          {searchLabel}
        </label>
        <input
          id={searchId}
          className="input h-[2rem] min-h-0 pl-[2.1rem]! text-sm"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
        />
      </div>



      {search ? (
        <button
          type="button"
          className="btn btn--quiet btn--sm h-[1rem] min-h-0 shrink-0"
          onClick={() => onSearchChange('')}
        >
          Clear search
        </button>
      ) : null}
    </div>
  );
}
