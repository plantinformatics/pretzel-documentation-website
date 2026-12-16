import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { LinkPicture } from '@/components/link-picture';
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

export async function GET(_request: Request, { params }: RouteContext<'/og/[...slug]'>) {
  const page = source.getPage((await params).slug.slice(0, -1)) ?? notFound();
  const { title, subtitle } = previewText(page);

  return new ImageResponse(
    <LinkPicture title={title} subtitle={subtitle} sprout={sprout} />,
    imageSize,
  );
}
