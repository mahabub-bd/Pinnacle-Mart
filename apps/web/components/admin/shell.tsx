'use client';

import { initials } from '@/lib/format';
import type { SessionUser } from '@pinnacle/types';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Building,
  ChevronDown,
  Close,
  Dashboard,
  Database,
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
  Wallet,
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
  { href: '/admin/invoices', label: 'Invoices', icon: FileText },
  { href: '/admin/expenses', label: 'Expenses', icon: Wallet },
  { href: '/admin/vendors', label: 'Vendors', icon: Building },
  { href: '/admin/accounting', label: 'Accounting', icon: Dashboard },
  { href: '/admin/accounts', label: 'Chart of accounts', icon: Database },
  { href: '/admin/ledgers', label: 'Ledgers', icon: Database },
  { href: '/admin/catalog', label: 'Catalog', icon: Layers },
  { href: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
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
  invoices: 'Invoices',
  expenses: 'Expenses',
  vendors: 'Vendors',
  accounting: 'Accounting',
  accounts: 'Chart of accounts',
  ledgers: 'Ledgers',
  catalog: 'Catalog',
  users: 'Users',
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
    <div className="grid min-h-dvh grid-cols-1 bg-bg min-[960px]:grid-cols-[16rem_minmax(0,1fr)]">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-65 border-0 bg-overlay min-[960px]:hidden"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-70 flex w-64 flex-col gap-1 overflow-y-auto border-r border-deep-line bg-deep px-[0.85rem] pb-4 pt-[1.1rem] text-deep-fg transition-transform duration-240 ease-(--ease) ${open ? 'translate-x-0' : '-translate-x-full'} min-[960px]:sticky min-[960px]:top-0 min-[960px]:h-dvh min-[960px]:translate-x-0`} aria-label="Admin navigation">
        <Link href="/admin" className="mb-3 flex items-center gap-2.5 border-b border-deep-line px-1.5 pb-4 pt-1">
          <BrandLockup onDark height={30} />
        </Link>

        <p className="px-2 pb-1 pt-3.5 font-mono text-[9px] uppercase tracking-[0.18em] text-deep-fg-2 opacity-80">Workspace</p>
        <nav className="grid gap-0.5">
          {nav.filter((item) => !item.adminOnly || user.role === 'ADMIN').map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2.5 rounded-[3px] px-2 py-2 text-sm text-deep-fg-2 transition-colors hover:bg-white/5 hover:text-deep-fg ${
                  isActive(item)
                    ? "bg-white/[0.07] text-white before:absolute before:left-[-0.85rem] before:top-1/2 before:h-[1.1rem] before:w-0.5 before:-translate-y-1/2 before:bg-accent-bright before:content-['']"
                    : ''
                }`}
                aria-current={isActive(item) ? 'page' : undefined}
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <p className="px-2 pb-1 pt-3.5 font-mono text-[9px] uppercase tracking-[0.18em] text-deep-fg-2 opacity-80">Site</p>
        <nav className="grid gap-0.5">
          <Link href="/" target="_blank" className="relative flex items-center gap-2.5 rounded-[3px] px-2 py-2 text-sm text-deep-fg-2 transition-colors hover:bg-white/5 hover:text-deep-fg">
            <External />
            View website
          </Link>
          <Link
            href="/admin/settings"
            className="relative flex items-center gap-2.5 rounded-[3px] px-2 py-2 text-sm text-deep-fg-2 transition-colors hover:bg-white/5 hover:text-deep-fg"
            aria-current={pathname === '/admin/settings' ? 'page' : undefined}
          >
            <Settings />
            Settings
          </Link>
        </nav>

        <div className="mt-auto border-t border-deep-line pt-4">
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[3px] border-0 bg-none p-1 pb-3 text-left transition-colors hover:bg-white/6 aria-expanded:bg-white/6"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              onClick={() => setUserMenuOpen((value) => !value)}
            >
              <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-deep-line bg-white/6 font-mono text-[10px] tracking-[0.06em] text-accent-bright" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] text-deep-fg">{user.name}</span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-deep-fg-2 opacity-85">{user.role === 'ADMIN' ? 'Administrator' : 'Editor'}</span>
              </span>
              <ChevronDown size={14} className={`flex-none text-deep-fg-2 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
            </button>
            {userMenuOpen ? (
              <div className="absolute inset-x-0 bottom-[calc(100%+0.25rem)] z-2 rounded border border-deep-line bg-deep p-1 shadow-[0_10px_30px_rgba(0,0,0,0.28)]" id="admin-user-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full cursor-pointer items-center gap-2 rounded-[3px] border-0 bg-none p-2 text-left text-[13px] text-deep-fg-2 transition-colors hover:bg-white/6 hover:text-deep-fg disabled:cursor-wait disabled:opacity-65 [&_svg]:h-4 [&_svg]:w-4"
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

      <div className="flex min-w-0 flex-col min-[960px]:col-start-2">
        <header className="sticky top-0 z-30 flex h-[3.75rem] items-center gap-4 border-b border-line bg-bg/88 px-4 xl:px-5 backdrop-blur-[10px]">
          <button
            type="button"
            className="icon-btn inline-flex min-[960px]:hidden"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={18} /> : <Menu size={18} />}
          </button>

          <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 [&_strong]:truncate [&_strong]:whitespace-nowrap [&_strong]:font-medium [&_strong]:text-fg">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <strong>{label}</strong>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link href="/" target="_blank" className="btn btn--quiet btn--sm">
              View site
              <External size={14} />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main id="main" className="w-full px-4 xl:px-5 pb-12 pt-[clamp(1.25rem,3vw,2.25rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
