'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// An unmanaged attribute preserves reveal state through React className updates.
// Elements mounted after observation begins render in their final state.
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    document.body.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.removeAttribute('data-reveal-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    );

    elements.forEach((el) => {
      // Already in view: leave visible right away.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.setAttribute('data-reveal-pending', '');
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      elements.forEach((element) => element.removeAttribute('data-reveal-pending'));
      document.body.classList.remove('reveal-ready');
    };
  }, [pathname]);

  return null;
}
