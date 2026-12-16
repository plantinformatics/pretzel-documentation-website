import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { imageName, imageSize, previewText } from '@/lib/link-preview';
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

/** Teams only shows the middle of the picture, and some apps crop it to a square, so everything fits in a square. */
const safeWidth = 600;

export async function GET(_request: Request, { params }: RouteContext<'/og/[...slug]'>) {
  const page = source.getPage((await params).slug.slice(0, -1)) ?? notFound();
  const { title, subtitle } = previewText(page);
  const long = title.length > 45;

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        // the same green as the sprout's own background, so its edges don't show
        background: '#14532d',
        color: 'white',
        textAlign: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a web page */}
      <img src={sprout} alt="" width={long ? 220 : 300} height={long ? 220 : 300} />
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: safeWidth,
          fontSize: long ? 44 : title.length > 20 ? 64 : 88,
          lineHeight: 1.12,
          letterSpacing: '-0.02em',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', width: safeWidth, marginTop: 18, fontSize: 36, lineHeight: 1.25, color: '#86efac' }}>
        {subtitle}
      </div>
    </div>,
    imageSize,
  );
}
