'use client';

import { useLinkStatus } from 'next/link';
import { createPortal } from 'react-dom';

export function NavigationPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  const status = document.getElementById('site-navigation-status');
  if (!status) return null;

  return createPortal(
    <div className="navigation-loader">
      <img src="/logo-small.webp" width={22} height={22} alt="" />
      <span>Yükleniyor…</span>
      <span className="navigation-loader__track" aria-hidden="true" />
    </div>,
    status
  );
}
