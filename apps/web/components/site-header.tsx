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
      className="site-header"
      ref={headerRef}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') scheduleClose();
      }}
    >
      <div className="container site-header__inner">
        <Logo />

        <nav className="site-nav" aria-label="Primary">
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
              className="site-nav__link"
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle />
          <Link href="/contact" className="btn btn--primary btn--sm site-header__cta">
            Start a project
            <ArrowRight size={16} className="arrow" />
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="icon-btn site-header__menu"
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
          className="megamenu"
          id="services-megamenu"
          ref={panelRef}
          onPointerEnter={clearClose}
        >
          <div className="container megamenu__inner">
            <div className="megamenu__intro">
              <p className="eyebrow">Services</p>
              <p className="megamenu__title">{numberToWord(services.length)} ways we get involved.</p>
              <Link href="/services" className="text-link">
                All services
                <ArrowRight size={14} className="arrow" />
              </Link>
              <p className="megamenu__note">
                Not sure where to start? Describe the problem and we will point you at the right
                one.
              </p>
            </div>

            <ul className="megamenu__list">
              {services.map((service) => {
                const Icon = serviceIcons[service.icon] ?? serviceIcons.code;
                return (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`} className="megamenu__item">
                      <span className="megamenu__icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span>
                        <span className="megamenu__name">{service.title}</span>
                        <span className="megamenu__desc">{service.tagline}</span>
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
        <div className="mobile-nav" id="mobile-nav" ref={panelRef}>
          <nav aria-label="Mobile">
            <details className="mobile-nav__group">
              <summary className="mobile-nav__link mobile-nav__summary">
                Services
                <ChevronDown size={16} />
              </summary>
              <ul className="mobile-nav__sub">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link href={`/services/${service.slug}`}>{service.title}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" className="mobile-nav__all">
                    All services
                  </Link>
                </li>
              </ul>
            </details>

            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="mobile-nav__link"
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
                <ArrowRight size={16} />
              </Link>
            ))}
            <Link
              href="/contact"
              className="mobile-nav__link"
              aria-current={isActive('/contact') ? 'page' : undefined}
            >
              Contact
              <ArrowRight size={16} />
            </Link>
          </nav>
          <Link href="/contact" className="btn btn--primary btn--block mobile-nav__cta">
            Start a project
            <ArrowRight size={16} className="arrow" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
