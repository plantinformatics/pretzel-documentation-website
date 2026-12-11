import type { Metadata } from 'next';
import { MovedHeadings } from '@/components/moved-headings';
import { Footer, gutter, Header } from '@/components/site-header';
import { TaskFinder } from '@/components/task-finder';
import { findProduct } from '@/lib/products';

// this address used to be Pretzel's home page, and other sites link to its headings
const movedHeadings = Object.fromEntries(
  [
    'whats-new-in-pretzel',
    '22nd-australian-barley-technical-symposium-workshop-2026-notes',
    'new-use-cases-added',
    'get-started-now',
  ].map((id) => [id, `${findProduct().home}#${id}`]),
);

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Page({ searchParams }: PageProps<'/'>) {
  // PROTOTYPE: compare landing pages at /?variant=A, in development and Vercel previews
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview') {
    const { variant } = await searchParams;
    if (typeof variant === 'string') {
      const { LandingPrototype } = await import('@/components/landing-prototype');
      return <LandingPrototype variant={variant} />;
    }
  }

  return (
    <>
      <MovedHeadings moved={movedHeadings} />
      <Header />
      <main className={`${gutter} flex-1 py-10 md:py-14`}>
        <TaskFinder />
      </main>
      <Footer />
    </>
  );
}
