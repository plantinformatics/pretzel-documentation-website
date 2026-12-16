import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageContent } from '@/components/page-content';
import { PageFeedback } from '@/components/page-feedback';
import { linkPreview } from '@/lib/link-preview';
import { ProductHighlight } from '@/lib/products';
import { source, standalonePages } from '@/lib/source';
import { slugify } from '@/markdown/heading-slug.mjs';

type Props = PageProps<'/[...slug]'>;

export default async function Page(props: Props) {
  const page = await findPage(props);
  const { toc } = await page.data.load();

  return (
    <DocsPage toc={toc} full={page.data.full}>
      <ProductHighlight slugs={page.slugs} />
      {!page.data.hideTitle && <DocsTitle id={slugify(page.data.title)}>{page.data.title}</DocsTitle>}
      {/* without the title above it, it's only for search engines and link previews */}
      {!page.data.hideTitle && <DocsDescription>{page.data.description}</DocsDescription>}
      <DocsBody>
        <PageContent page={page} />
      </DocsBody>
      {/* home pages hide their title, and have nothing to rate */}
      {!page.data.hideTitle && <PageFeedback key={page.url} page={page.url} />}
    </DocsPage>
  );
}

// pages outside the content folder are 404s, without rendering anything
export const dynamicParams = false;

export function generateStaticParams() {
  // these have their own layouts, in src/app/page.tsx and src/app/strategic-partnership/page.tsx
  return source.generateParams().filter(({ slug }) => slug.length > 0 && !standalonePages.has(slug.join('/')));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await findPage(props);

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: `${page.url}/` },
    ...linkPreview(page),
  };
}

async function findPage({ params }: Props) {
  return source.getPage((await params).slug) ?? notFound();
}
