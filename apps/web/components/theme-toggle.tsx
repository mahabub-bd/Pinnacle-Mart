'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from './icons';

type Theme = 'light' | 'dark';

export function ThemeToggle({ label = false }: { label?: boolean }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === 'dark' ? 'dark' : 'light');
    setReady(true);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem('pm-theme', next);
    } catch {
      /* storage blocked — the theme still applies for this page */
    }
    setTheme(next);
  }

  const nextLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className={label ? 'btn btn--quiet btn--sm theme-toggle' : 'icon-btn theme-toggle'}
      onClick={toggle}
      aria-label={nextLabel}
      title={nextLabel}
      aria-pressed={theme === 'dark'}
    >
      {ready && theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      {label ? <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span> : null}
    </button>
  );
}
