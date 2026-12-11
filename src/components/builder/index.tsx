'use client';

import dynamic from 'next/dynamic';

/** The page builder. It starts from a draft saved in the browser, so it can't be prepared on the server. */
export const PageBuilder = dynamic(() => import('./page-builder').then((module) => module.PageBuilder), {
  ssr: false,
  loading: () => <p className="p-6 text-sm text-fd-muted-foreground">Loading the page builder…</p>,
});
