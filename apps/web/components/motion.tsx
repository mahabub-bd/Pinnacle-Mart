'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Reveals section headers as they enter the viewport. Only elements that start
 * below the fold are armed, so nothing is hidden on first paint, without JS, or
 * in full-page captures of the top of the page.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('.section-head, .masthead__title'),
    );
    const viewport = window.innerHeight;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );

    for (const node of nodes) {
      if (node.classList.contains('is-revealed')) continue;
      const rect = node.getBoundingClientRect();
      if (rect.top > viewport * 0.92) {
        node.classList.add('reveal-armed');
        observer.observe(node);
      }
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
