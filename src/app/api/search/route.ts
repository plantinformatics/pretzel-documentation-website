import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

export const { GET } = createFromSource({
  ...source,
  // the home page only leads to other pages, so finding it doesn't help
  getPages: (...args) => source.getPages(...args).filter(({ url }) => url !== '/'),
});
