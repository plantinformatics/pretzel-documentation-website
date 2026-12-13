import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageContent } from '@/components/page-content';
import { Footer, gutter, Header } from '@/components/site-header';
import { source } from '@/lib/source';

// this page used to be its own site at https://agg.plantinformatics.io/strategic-partnership/
const findPage = () => source.getPage(['strategic-partnership']) ?? notFound();

export function generateMetadata(): Metadata {
  const { title, description } = findPage().data;
  return { title, description, alternates: { canonical: '/strategic-partnership/' } };
}

/**
 * The AGG Strategic Partnership's page. Its contents are in `content/docs/strategic-partnership.mdx`.
 * It isn't one of our products, so it has no sidebar, and only people given its address find it.
 */
export default async function Page({ searchParams }: PageProps<'/strategic-partnership'>) {
  // PROTOTYPE: compare layouts at ?variant=A to E, in development and Vercel previews
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview') {
    const { variant } = await searchParams;
    if (typeof variant === 'string') {
      const { StrategicPartnershipPrototype } = await import('@/components/strategic-partnership-prototype');
      return <StrategicPartnershipPrototype variant={variant} />;
    }
  }

  const page = findPage();
  const { toc } = await page.data.load();
  const sections = toc.filter(({ depth }) => depth === 2);

  return (
    <>
      <Header />
      <div className={`${gutter} flex-1 gap-12 py-10 md:py-14 xl:grid xl:grid-cols-[minmax(0,1fr)_14rem]`}>
        <main className="prose max-w-none min-w-0">
          <PageContent page={page} />
        </main>
        <nav aria-label="On this page" className="sticky top-8 self-start text-sm max-xl:hidden">
          <p className="mb-3 font-medium">On this page</p>
          <ul className="space-y-2 border-s ps-4 text-fd-muted-foreground">
            {sections.map(({ url, title }) => (
              <li key={url}>
                <a href={url} className="hover:text-fd-foreground">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <Footer />
    </>
  );
}
