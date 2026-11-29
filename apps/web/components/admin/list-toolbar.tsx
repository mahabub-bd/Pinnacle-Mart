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
    <div className="toolbar admin-list-toolbar">
      {children}
      <div className="search admin-list-toolbar__search">
        <Search size={16} />
        <label className="sr-only" htmlFor={searchId}>
          {searchLabel}
        </label>
        <input
          id={searchId}
          className="input"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
        />
      </div>
      {resultCount ? (
        <span className="mono text-[11px]">
          {resultCount.visible} of {resultCount.total}
        </span>
      ) : null}
      {search ? (
        <button type="button" className="btn btn--quiet btn--sm" onClick={() => onSearchChange('')}>
          Clear search
        </button>
      ) : null}
    </div>
  );
}
