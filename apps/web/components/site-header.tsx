'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Service } from '@pinnacle/types';
import { numberToWord } from '@/lib/format';
import { ArrowRight, ChevronDown, Close, Menu, serviceIcons } from './icons';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

const links = [
  { href: '/work', label: 'Work' },
  { href: '/insights', label: 'Insights' },
  { href: '/about', label: 'About' },
];

export function SiteHeader({ services }: { services: Service[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const first = panelRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!servicesOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setServicesOpen(false);
    };

    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [servicesOpen]);

  const clearClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const openServices = () => {
    clearClose();
    setOpen(false);
    setServicesOpen(true);
  };

  const scheduleClose = () => {
    clearClose();
    closeTimer.current = setTimeout(() => setServicesOpen(false), 180);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const servicesActive = pathname.startsWith('/services');

  return (
    <header
      className="sticky top-0 z-50 border-b border-line bg-bg/88 backdrop-blur-[12px] [backdrop-filter:saturate(1.1)_blur(12px)]"
      ref={headerRef}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') scheduleClose();
      }}
    >
      <div className="container flex h-[4.5rem] items-center gap-8">
        <Logo />

        <nav className="ml-auto hidden items-center gap-1 min-[900px]:flex" aria-label="Primary">
          <button
            ref={triggerRef}
            type="button"
            className="site-nav__link nav-trigger"
            aria-expanded={servicesOpen}
            aria-controls="services-megamenu"
            aria-haspopup="true"
            data-active={servicesActive}
            onClick={() => setServicesOpen((value) => !value)}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') openServices();
            }}
          >
            Services
            <ChevronDown size={13} />
          </button>

          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative rounded-[4px] px-3 py-2 text-sm font-medium text-fg-2 transition-colors hover:bg-surface hover:text-fg aria-[current=page]:text-fg aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-[0.1rem] aria-[current=page]:after:h-px aria-[current=page]:after:bg-accent aria-[current=page]:after:content-['']"
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 min-[900px]:ml-2">
          <ThemeToggle />
          <Link href="/contact" className="btn btn--primary btn--sm hidden min-[900px]:inline-flex">
            Start a project
            <ArrowRight size={16} className="arrow" />
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="icon-btn flex-none min-[900px]:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {servicesOpen ? (
        <div
          className="absolute inset-x-0 top-full z-55 border-b border-line bg-bg shadow-[0_30px_50px_-34px_rgba(13,26,22,0.4)] dark:shadow-[0_40px_60px_-30px_rgba(0,0,0,0.7)] [animation:menu-in_180ms_var(--ease)] motion-reduce:[animation:none]"
          id="services-megamenu"
          ref={panelRef}
          onPointerEnter={clearClose}
        >
          <div className="container grid grid-cols-[15rem_minmax(0,1fr)] gap-10 py-[1.6rem] pb-[1.9rem]">
            <div className="megamenu__intro">
              <p className="eyebrow">Services</p>
              <p className="mx-[0.5rem] mb-[0.9rem] mt-2 max-w-[16ch] text-[1.25rem] leading-[1.15] tracking-[-0.02em]">{numberToWord(services.length)} ways we get involved.</p>
              <Link href="/services" className="text-link">
                All services
                <ArrowRight size={14} className="arrow" />
              </Link>
              <p className="mt-6 max-w-[24ch] text-[13px] leading-[1.5] text-fg-3">
                Not sure where to start? Describe the problem and we will point you at the right
                one.
              </p>
            </div>

            <ul className="grid grid-cols-[repeat(2,minmax(0,1fr))] content-start gap-x-5 gap-y-[0.2rem] min-[1100px]:grid-cols-[repeat(3,minmax(0,1fr))]">
              {services.map((service) => {
                const Icon = serviceIcons[service.icon] ?? serviceIcons.code;
                return (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`} className="flex gap-[0.7rem] rounded-[3px] px-2 py-[0.55rem] hover:bg-surface">
                      <span className="grid h-[1.9rem] w-[1.9rem] flex-none place-items-center rounded-[3px] border border-line bg-surface text-accent" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span>
                        <span className="block text-[0.9375rem] font-medium leading-[1.25] tracking-[-0.01em]">{service.title}</span>
                        <span className="mt-[0.15rem] block text-xs leading-[1.4] text-fg-3">{service.tagline}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="border-t border-line bg-bg px-[var(--gutter)] pb-6 pt-4 min-[900px]:hidden" id="mobile-nav" ref={panelRef}>
          <nav aria-label="Mobile">
            <details className="border-b border-line">
              <summary className="flex list-none cursor-pointer items-center justify-between border-b-0 py-[0.85rem] text-[1.0625rem] [&_svg]:transition-transform [[open]>&_svg]:rotate-180">
                Services
                <ChevronDown size={16} />
              </summary>
              <ul className="grid gap-[0.55rem] pb-[0.9rem] pl-4 pt-[0.1rem] [&_a]:text-[0.9375rem] [&_a]:text-fg-2 hover:[&_a]:text-accent">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`}>{service.title}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" className="!text-accent">
                    All services
                  </Link>
                </li>
              </ul>
            </details>

            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between border-b border-line py-[0.85rem] text-[1.0625rem] aria-[current=page]:text-accent"
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
                <ArrowRight size={16} />
              </Link>
            ))}
            <Link
              href="/contact"
              className="flex items-center justify-between border-b border-line py-[0.85rem] text-[1.0625rem] aria-[current=page]:text-accent"
              aria-current={isActive('/contact') ? 'page' : undefined}
            >
              Contact
              <ArrowRight size={16} />
            </Link>
          </nav>
          <Link href="/contact" className="btn btn--primary btn--block mt-[1.25rem]">
            Start a project
            <ArrowRight size={16} className="arrow" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
