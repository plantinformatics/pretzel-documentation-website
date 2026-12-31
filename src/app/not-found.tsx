import Link from 'next/link';
import { DocsSearch } from '@/components/search-provider';
import { TrackNotFound } from '@/components/track-not-found';

export default function NotFound() {
  return (
    <DocsSearch>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <TrackNotFound />
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-fd-muted-foreground">This page may have moved or been removed.</p>
        <Link href="/" className="font-medium text-fd-primary underline">
          Go to the documentation
        </Link>
      </main>
    </DocsSearch>
  );
}
