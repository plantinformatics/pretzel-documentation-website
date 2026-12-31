import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MovedHeadings } from '@/components/moved-headings';
import { PageContent } from '@/components/page-content';
import { DocsSearch } from '@/components/search-provider';
import { Footer, gutter, Header } from '@/components/site-header';
import { linkPreview } from '@/lib/link-preview';
import { findProduct } from '@/lib/products';
import { source } from '@/lib/source';

// this address used to be Pretzel's home page, and other sites link to its headings
const movedHeadings = Object.fromEntries(
  [
    'whats-new-in-pretzel',
    '22nd-australian-barley-technical-symposium-workshop-2026-notes',
    'new-use-cases-added',
    'get-started-now',
  ].map((id) => [id, `${findProduct().home}#${id}`]),
);

const findPage = () => source.getPage([]) ?? notFound();

export function generateMetadata(): Metadata {
  const page = findPage();
  const { title, description } = page.data;
  return {
    title: { absolute: title },
    ...(description && { description }),
    alternates: { canonical: '/' },
    ...linkPreview(page),
  };
}

/** The site's home page. Its contents are in `content/docs/index.mdx`. */
export default async function Page({ searchParams }: PageProps<'/'>) {
  // PROTOTYPE: compare landing pages at /?variant=A, in development and Vercel previews
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview') {
    const { variant } = await searchParams;
    if (typeof variant === 'string') {
      const { LandingPrototype } = await import('@/components/landing-prototype');
      return (
        <DocsSearch>
          <LandingPrototype variant={variant} />
        </DocsSearch>
      );
    }
  }

  return (
    <DocsSearch>
      <MovedHeadings moved={movedHeadings} />
      <Header />
      <main className={`${gutter} flex-1 py-10 md:py-14`}>
        <div className="prose max-w-none">
          <PageContent page={findPage()} />
        </div>
      </main>
      <Footer />
    </DocsSearch>
  );
}
