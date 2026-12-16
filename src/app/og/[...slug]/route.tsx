import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { imageName, imageSize } from '@/lib/link-preview';
import { findProduct } from '@/lib/products';
import { siteName } from '@/lib/site';
import { source, standalonePages } from '@/lib/source';

// The picture a link to a page shows. `opengraph-image.tsx` can't be in a `[...slug]` folder, so this is a route of its own.

// they're all drawn when the site is built
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return source
    .getPages()
    .filter(({ slugs }) => !standalonePages.has(slugs.join('/')))
    .map(({ slugs }) => ({ slug: [...slugs, imageName] }));
}

const sprout = `data:image/svg+xml;base64,${await readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64')}`;

export async function GET(_request: Request, { params }: RouteContext<'/og/[...slug]'>) {
  const slugs = (await params).slug.slice(0, -1);
  const page = source.getPage(slugs) ?? notFound();
  const { heading, above, below } = words(slugs, page.data.title);

  return new ImageResponse(
    // the same green as the sprout's own background, so its edges don't show
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#14532d', color: 'white', position: 'relative' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a web page */}
      <img src={sprout} alt="" width={560} height={560} style={{ position: 'absolute', right: -50, top: 35 }} />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 760, padding: '64px 0 64px 72px' }}>
        <div style={{ display: 'flex', fontSize: 32, color: '#86efac' }}>{above}</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: heading.length > 60 ? 52 : 72, lineHeight: 1.12, letterSpacing: '-0.02em' }}>{heading}</div>
          {below && <div style={{ display: 'flex', marginTop: 24, fontSize: 34, lineHeight: 1.3, opacity: 0.85 }}>{below}</div>}
        </div>
      </div>
    </div>,
    imageSize,
  );
}

/** What the picture says. Home pages show what they're the home of, as their own titles are only for the sidebar. */
function words(slugs: string[], title: string): { heading: string; above: string; below?: string } {
  if (slugs.length === 0) return { heading: siteName, above: 'Genolink · Pretzel · Fairybread', below: 'Connecting genomics data to research and breeding knowledge' };

  const product = findProduct(slugs[0]);
  if (product.home === `/${slugs.join('/')}/`) return { heading: product.name, above: siteName, below: product.description };
  return { heading: title, above: siteName, below: product.name };
}
