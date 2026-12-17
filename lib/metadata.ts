import type { Metadata } from 'next';
import type { SiteContent } from './types';

export function shareImage(image?: string): string | undefined {
  if (image && /^(\/(?!\/)|https?:\/\/)/i.test(image)) return image;
}

export function pageMetadata(
  content: Pick<SiteContent, 'brand' | 'seo'>,
  { title, description, path, image }: {
    title: string;
    description: string;
    path: string;
    image?: string;
  }
): Metadata {
  const shareTitle = title + ' — ' + content.brand.name;
  const cover = shareImage(image) || shareImage(content.seo.ogImage) || '/opengraph-image';

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      siteName: content.brand.name,
      locale: 'tr_TR',
      type: 'website',
      images: [{ url: cover }]
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [cover]
    }
  };
}
