import Link from 'fumadocs-core/link';
import { Lightbox } from 'fumadocs-ui/components/image-zoom';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentProps } from 'react';
import { pageComponents } from '@/components/mdx';
import { PageFeedback } from '@/components/page-feedback';
import { ProductHighlight } from '@/lib/products';
import { source } from '@/lib/source';
import { slugify } from '@/markdown/heading-slug.mjs';

type Props = PageProps<'/[...slug]'>;

export default async function Page(props: Props) {
  const page = await findPage(props);
  const { body: Content, toc } = await page.data.load();

  /** Links can name another page's file, which also works when reading on GitHub. */
  function PageLink({ href, ...props }: ComponentProps<'a'>) {
    const file = href && /^[\w-][^:?#]*\.mdx?(?=#|$)/.test(href) ? `./${href}` : href;
    return <Link {...props} href={file && source.resolveHref(file, page)} />;
  }

  return (
    <DocsPage toc={toc} full={page.data.full}>
      <ProductHighlight slugs={page.slugs} />
      {!page.data.hideTitle && <DocsTitle id={slugify(page.data.title)}>{page.data.title}</DocsTitle>}
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <Lightbox>
          <Content components={{ ...pageComponents, a: PageLink }} />
        </Lightbox>
      </DocsBody>
      {/* home pages hide their title, and have nothing to rate */}
      {!page.data.hideTitle && <PageFeedback key={page.url} page={page.url} />}
    </DocsPage>
  );
}

// pages outside the content folder are 404s, without rendering anything
export const dynamicParams = false;

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await findPage(props);

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: `${page.url}/` },
  };
}

async function findPage({ params }: Props) {
  return source.getPage((await params).slug) ?? notFound();
}
