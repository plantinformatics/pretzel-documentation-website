import type { Metadata } from 'next';
import { findProduct } from './products';
import { siteDescription, siteName } from './site';
import type { source } from './source';

type Page = NonNullable<ReturnType<typeof source.getPage>>;
/** What a preview needs to know about a page, which the page builder has before it's published. */
type PreviewedPage = Pick<Page, 'slugs' | 'url'> & { data: Pick<Page['data'], 'title' | 'description'> };

/** The end of every picture's address, after its page's. */
export const imageName = 'image.png';
export const imageSize = { width: 1200, height: 630 };

/** What a link to a page shows in Teams, Slack, email and social media. `src/app/og/[...slug]/route.tsx` draws the picture. */
export function linkPreview(page: Page): Pick<Metadata, 'openGraph' | 'twitter'> {
  const { title, description } = previewText(page);
  const image = {
    url: ['/og', ...page.slugs.map(encodeURIComponent), imageName].join('/'),
    alt: `${title}, under the ${siteName} sprout`,
    ...imageSize,
  };

  return {
    openGraph: { title, description, url: page.url === '/' ? '/' : `${page.url}/`, siteName, type: 'website', images: image },
    twitter: { card: 'summary_large_image', title, description, images: image },
  };
}

/**
 * The words in a page's preview. `subtitle` goes in the picture, under the title.
 * A page's own `description` is used if it has one. Otherwise it's about the product.
 * Home pages are called what they're the home of, as their own titles are only for the sidebar.
 */
export function previewText({ slugs, url, data }: PreviewedPage): { title: string; subtitle: string; description: string } {
  if (url === '/') return { title: siteName, subtitle: siteDescription, description: data.description ?? siteDescription };

  const product = findProduct(slugs[0]);
  if (product.home === `${url}/`) {
    return { title: product.name, subtitle: product.description, description: data.description ?? product.description };
  }
  return { title: data.title, subtitle: product.name, description: data.description ?? `${product.name}: ${product.description}` };
}
