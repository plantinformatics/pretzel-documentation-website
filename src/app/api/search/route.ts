import { createFromSource } from 'fumadocs-core/search/server';
import { source, standalonePages } from '@/lib/source';

export const { GET } = createFromSource({
  ...source,
  // the home page only leads to other pages, so finding it doesn't help.
  // Standalone pages aren't part of the docs.
  getPages: (...args) =>
    source.getPages(...args).filter(({ url, slugs }) => url !== '/' && !standalonePages.has(slugs.join('/'))),
});
