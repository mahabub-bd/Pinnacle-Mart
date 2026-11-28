'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { SessionUser } from '@pinnacle/types';
import { initials } from '@/lib/format';
import {
  Building,
  ChevronDown,
  Close,
  Dashboard,
  External,
  FileText,
  Folder,
  Inbox,
  Layers,
  LogOut,
  Menu,
  Quote,
  Settings,
  Users,
} from '../icons';
import { BrandLockup } from '../logo';
import { ThemeToggle } from '../theme-toggle';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: Dashboard, exact: true },
  { href: '/admin/inquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/services', label: 'Services', icon: Layers },
  { href: '/admin/work', label: 'Case studies', icon: Folder },
  { href: '/admin/insights', label: 'Insights', icon: FileText },
  { href: '/admin/team', label: 'Team', icon: Users },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Quote },
  { href: '/admin/clients', label: 'Clients', icon: Building },
];

const sectionLabels: Record<string, string> = {
  '': 'Dashboard',
  inquiries: 'Enquiries',
  services: 'Services',
  work: 'Case studies',
  insights: 'Insights',
  team: 'Team',
  testimonials: 'Testimonials',
  clients: 'Clients',
  settings: 'Site settings',
};

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open && !userMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, userMenuOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!userMenuRef.current?.contains(event.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [userMenuOpen]);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.replace('/admin/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const segment = pathname.replace('/admin', '').replace(/^\//, '').split('/')[0] ?? '';
  const label = sectionLabels[segment] ?? 'Dashboard';
  const isActive = (item: (typeof nav)[number]) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <div className="admin">
      {open ? (
        <button
          type="button"
          className="admin-backdrop"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside className={`admin-side ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
        <Link href="/admin" className="admin-side__brand">
          <BrandLockup onDark height={30} />
        </Link>

        <p className="admin-side__section">Workspace</p>
        <nav className="admin-nav">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="admin-nav__link"
                aria-current={isActive(item) ? 'page' : undefined}
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <p className="admin-side__section">Site</p>
        <nav className="admin-nav">
          <Link href="/" target="_blank" className="admin-nav__link">
            <External />
            View website
          </Link>
          <Link
            href="/admin/settings"
            className="admin-nav__link"
            aria-current={pathname === '/admin/settings' ? 'page' : undefined}
          >
            <Settings />
            Settings
          </Link>
        </nav>

        <div className="admin-side__foot">
          <div className="admin-user-menu" ref={userMenuRef}>
            <button
              type="button"
              className="admin-user admin-user--trigger"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              onClick={() => setUserMenuOpen((value) => !value)}
            >
              <span className="admin-user__avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="admin-user__meta">
                <span className="admin-user__name">{user.name}</span>
                <span className="admin-user__role">{user.role === 'ADMIN' ? 'Administrator' : 'Editor'}</span>
              </span>
              <ChevronDown size={14} className="admin-user__chevron" />
            </button>
            {userMenuOpen ? (
              <div className="admin-user__dropdown" id="admin-user-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="admin-side__signout"
                  onClick={signOut}
                  disabled={signingOut}
                >
                  <LogOut />
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-btn admin-topbar__menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={18} /> : <Menu size={18} />}
          </button>

          <div className="admin-crumbs">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <strong>{label}</strong>
          </div>

          <div className="admin-topbar__actions">
            <Link href="/" target="_blank" className="btn btn--quiet btn--sm">
              View site
              <External size={14} />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main id="main" className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}
