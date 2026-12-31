import { SiteLink } from './SiteLink';
import type { ReactNode } from 'react';
import { safeHref } from '@/lib/utils';

type SmartLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  ariaCurrent?: 'page';
  onClick?: () => void;
};

export function SmartLink({
  href,
  children,
  className,
  ariaLabel,
  ariaCurrent,
  onClick
}: SmartLinkProps) {
  const target = safeHref(href, '#');
  const isPlain = /^(https?:|mailto:|tel:|#)/.test(target);

  if (isPlain) {
    const external = /^https?:/.test(target);
    return (
      <a
        href={target}
        className={className}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <SiteLink href={target} className={className} aria-label={ariaLabel} aria-current={ariaCurrent} onClick={onClick}>
      {children}
    </SiteLink>
  );
}
