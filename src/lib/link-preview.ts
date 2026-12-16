import type { Metadata } from 'next';
import { siteName } from './site';
import type { source } from './source';

type Page = NonNullable<ReturnType<typeof source.getPage>>;

/** The end of every picture's address, after its page's. */
export const imageName = 'image.png';
export const imageSize = { width: 1200, height: 630 };

/** What a link to a page shows in Teams, Slack, email and social media. `src/app/og/[...slug]/route.tsx` draws the picture. */
export function linkPreview({ data: { title, description }, slugs, url }: Page): Pick<Metadata, 'openGraph' | 'twitter'> {
  const image = { url: ['/og', ...slugs.map(encodeURIComponent), imageName].join('/'), alt: `${title}, beside the ${siteName} sprout`, ...imageSize };

  return {
    openGraph: { title, description, url: url === '/' ? url : `${url}/`, siteName, type: 'website', images: image },
    twitter: { card: 'summary_large_image', title, description, images: image },
  };
}
