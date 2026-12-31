import { SiteLink } from './SiteLink';
import type { SiteContent } from '@/lib/types';

export function Brand({ brand, onClick }: { brand: SiteContent['brand']; onClick?: () => void }) {
  const logo = brand.logoImage === '/logo.png' ? '/logo-small.webp' : brand.logoImage;

  return (
    <SiteLink href="/" className="brand" aria-label={`${brand.name} ana sayfa`} onClick={onClick}>
      {logo ? <img className="brand__image" src={logo} alt="" width={33} height={33} /> : null}
      <span>{brand.name}</span>
    </SiteLink>
  );
}
