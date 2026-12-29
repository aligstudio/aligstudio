import type { ReactNode } from 'react';
import { SiteShell } from '@/components/SiteShell';
import { getContent } from '@/lib/content';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const content = await getContent();
  return <SiteShell content={content}>{children}</SiteShell>;
}
