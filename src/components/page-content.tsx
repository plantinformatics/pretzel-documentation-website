import Link from 'fumadocs-core/link';
import { Lightbox } from 'fumadocs-ui/components/image-zoom';
import type { ComponentProps } from 'react';
import { source } from '@/lib/source';
import { pageComponents } from './mdx';

type Page = NonNullable<ReturnType<typeof source.getPage>>;

/** What's written in a page. */
export async function PageContent({ page }: { page: Page }) {
  const { body: Content } = await page.data.load();

  /** Links can name another page's file, which also works when reading on GitHub. */
  function PageLink({ href, ...props }: ComponentProps<'a'>) {
    const file = href && /^[\w-][^:?#]*\.mdx?(?=#|$)/.test(href) ? `./${href}` : href;
    return <Link {...props} href={file && source.resolveHref(file, page)} />;
  }

  return (
    <Lightbox>
      <Content components={{ ...pageComponents, a: PageLink }} />
    </Lightbox>
  );
}
