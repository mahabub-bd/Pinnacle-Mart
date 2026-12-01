'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export type AdminTabTone = 'new' | 'contacted' | 'qualified' | 'won' | 'lost';

export type AdminTabItem = {
  value: string;
  label: string;
  count?: number;
  tone?: AdminTabTone;
  description?: string;
  icon?: ReactNode;
};

type Props = {
  items: AdminTabItem[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  variant?: 'rail' | 'menu';
  menuColumns?: 4 | 5 | 6 | 7 | 8;
};

export function AdminTabs({
  items,
  value,
  onChange,
  ariaLabel,
  className,
  variant = 'rail',
  menuColumns = 4,
}: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const isMenu = variant === 'menu';

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    let next: number | null = null;

    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;

    if (next === null) return;
    event.preventDefault();
    onChange(items[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div className={`admin-tabs ${isMenu ? 'admin-tabs--menu' : ''} ${className ?? ''}`.trim()}>
      <div
        className={isMenu ? `admin-tab-menu admin-tab-menu--cols-${menuColumns}` : 'admin-tabs__list'}
        role="tablist"
        aria-label={ariaLabel}
      >
        {items.map((item, index) => {
          const selected = item.value === value;
          const common = {
            ref: (node: HTMLButtonElement | null) => {
              refs.current[index] = node;
            },
            type: 'button' as const,
            role: 'tab' as const,
            'aria-selected': selected,
            tabIndex: selected ? 0 : -1,
            onClick: () => onChange(item.value),
            onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => move(event, index),
          };

          if (isMenu) {
            return (
              <button key={item.value} className="admin-tab-menu__item" data-tone={item.tone} {...common}>
                {item.icon ? <span className="admin-tab-menu__icon">{item.icon}</span> : null}
                <span className="min-w-0 flex-1">
                  <span className="admin-tab-menu__label">{item.label}</span>
                  {item.description ? (
                    <span className="admin-tab-menu__hint">{item.description}</span>
                  ) : null}
                </span>
                {typeof item.count === 'number' ? (
                  <span className="admin-tab-menu__count">{item.count}</span>
                ) : (
                  <span className="admin-tab-menu__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                )}
              </button>
            );
          }

          return (
            <button
              key={item.value}
              data-tone={item.tone}
              className="admin-tab"
              {...common}
            >
              {item.tone ? <span className="admin-tab__dot" aria-hidden="true" /> : null}
              <span>{item.label}</span>
              {typeof item.count === 'number' ? (
                <span className="admin-tab__count">{item.count}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
