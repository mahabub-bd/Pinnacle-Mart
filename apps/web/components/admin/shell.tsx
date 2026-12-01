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

type NavItem = {
  href: string;
  label: string;
  icon: typeof Dashboard;
  exact?: boolean;
  adminOnly?: boolean;
};

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: Dashboard, exact: true },
      { href: '/admin/inquiries', label: 'Enquiries', icon: Inbox },
    ],
  },
  {
    label: 'Website',
    items: [
      { href: '/admin/services', label: 'Services', icon: Layers },
      { href: '/admin/work', label: 'Case studies', icon: Folder },
      { href: '/admin/insights', label: 'Insights', icon: FileText },
      { href: '/admin/team', label: 'Team', icon: Users },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Quote },
      { href: '/admin/clients', label: 'Clients', icon: Building },
    ],
  },
  {
    label: 'Finance',
    items: [
      { href: '/admin/invoices', label: 'Invoices', icon: FileText },
      { href: '/admin/expenses', label: 'Expenses', icon: Wallet },
      { href: '/admin/vendors', label: 'Vendors', icon: Building },
      { href: '/admin/accounting', label: 'Accounting', icon: Dashboard },
      { href: '/admin/accounts', label: 'Chart of accounts', icon: Database },
      { href: '/admin/ledgers', label: 'Ledgers', icon: Database },
    ],
  },
  {
    label: 'Commerce',
    items: [{ href: '/admin/catalog', label: 'Catalog', icon: Layers }],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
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
  const groups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.adminOnly || user.role === 'ADMIN'),
    }))
    .filter((group) => group.items.length > 0);
  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-bg min-[960px]:grid-cols-[17rem_minmax(0,1fr)]">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-65 border-0 bg-overlay min-[960px]:hidden"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-70 flex w-[17rem] flex-col overflow-y-auto border-r border-deep-line bg-deep px-3 pb-3 pt-4 text-deep-fg transition-transform duration-240 ease-(--ease) [scrollbar-width:thin] ${open ? 'translate-x-0' : '-translate-x-full'} min-[960px]:sticky min-[960px]:top-0 min-[960px]:h-dvh min-[960px]:translate-x-0`} aria-label="Admin navigation">
        <Link href="/admin" className="mb-2 flex items-center gap-2.5 border-b border-deep-line px-1.5 pb-4 pt-1">
          <BrandLockup onDark height={30} />
        </Link>

        <div className="flex flex-1 flex-col gap-1 pt-1">
          {groups.map((group, index) => (
            <div key={group.label} className={index === 0 ? '' : 'mt-2'}>
              <p className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-deep-fg-2/65">{group.label}</p>
              <nav className="grid gap-0.5" aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] font-medium leading-none transition-colors duration-150 ${
                        active
                          ? "bg-white/[0.075] text-white before:absolute before:left-0 before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-accent-bright before:content-['']"
                          : 'text-deep-fg-2 hover:bg-white/[0.045] hover:text-deep-fg'
                      }`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon
                        size={16}
                        className={`flex-none transition-colors ${active ? 'text-accent-bright' : 'text-deep-fg-2/75 group-hover:text-deep-fg'}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="relative border-t border-deep-line pt-3" ref={userMenuRef}>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-none px-1.5 py-2 text-left transition-colors hover:bg-white/6 aria-expanded:bg-white/6"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              onClick={() => setUserMenuOpen((value) => !value)}
            >
              <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-deep-line bg-white/6 font-mono text-[10px] tracking-[0.06em] text-accent-bright ring-1 ring-accent-bright/20" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] text-deep-fg">{user.name}</span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-deep-fg-2 opacity-85">{user.role === 'ADMIN' ? 'Administrator' : 'Editor'}</span>
              </span>
              <ChevronDown size={14} className={`flex-none text-deep-fg-2 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
            </button>
            {userMenuOpen ? (
              <div className="absolute inset-x-0 bottom-[calc(100%+0.4rem)] z-2 rounded-lg border border-deep-line bg-deep p-1 shadow-[0_10px_30px_rgba(0,0,0,0.28)]" id="admin-user-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-none p-2 text-left text-[14px] text-deep-fg-2 transition-colors hover:bg-white/6 hover:text-deep-fg disabled:cursor-wait disabled:opacity-65 [&_svg]:h-4 [&_svg]:w-4"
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
