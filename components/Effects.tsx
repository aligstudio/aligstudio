'use client';

import { useEffect, useRef } from 'react';

export function Effects() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;

    function updateProgress() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? Math.max(0, Math.min(window.scrollY / distance, 1)) : 0;
      if (bar.current) bar.current.style.transform = 'scaleX(' + progress + ')';
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    }

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
