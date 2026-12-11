import type { Metadata } from 'next';
import { StartPage } from '@/components/start-page';
import { findProduct } from '@/lib/products';

// this address used to be Pretzel's home page, and other sites link to its headings
const movedHeadings = [
  'whats-new-in-pretzel',
  '22nd-australian-barley-technical-symposium-workshop-2026-notes',
  'new-use-cases-added',
  'get-started-now',
  'funding',
];

export const metadata: Metadata = { alternates: { canonical: findProduct().home } };

export default function Page() {
  return <StartPage movedHeadings={movedHeadings} />;
}
