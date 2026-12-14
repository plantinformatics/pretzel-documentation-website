import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageContent } from '@/components/page-content';
import { Footer } from '@/components/site-header';
import { source } from '@/lib/source';

// this page used to be its own site at https://agg.plantinformatics.io/strategic-partnership/
const findPage = () => source.getPage(['strategic-partnership']) ?? notFound();

export function generateMetadata(): Metadata {
  const { title, description } = findPage().data;
  // the page stands on its own domain, so its title leaves off the docs site's name
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/strategic-partnership/' },
    openGraph: { title, description, url: '/strategic-partnership/', siteName: title, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/**
 * The AGG Strategic Partnership's page. Its contents are in `content/docs/strategic-partnership.mdx`,
 * laid out by the blocks in `src/components/partnership.tsx`.
 * It isn't one of our products, so it has no sidebar or search, and only people given its address find it.
 */
export default function Page() {
  return (
    <>
      {/* everything is in a column, except blocks marked as wide as the screen */}
      <main className="prose max-w-none flex-1 pb-16 break-words [&>*]:mx-auto [&>*]:max-w-6xl [&>*]:px-6 [&>[data-bleed]]:max-w-none [&>[data-bleed]]:px-0">
        <PageContent page={findPage()} />
      </main>
      <Footer />
    </>
  );
}
