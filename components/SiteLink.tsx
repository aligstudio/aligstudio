import Link from 'next/link';
import type { ComponentProps } from 'react';
import { NavigationPending } from './NavigationPending';

export function SiteLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <NavigationPending />
    </Link>
  );
}
