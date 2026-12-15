import { defineConfig } from 'fumadocs-mdx/config';
import media from './media.json';
import { createMarkdownOptions } from './src/markdown/options.mjs';
import { recentRegistry } from './src/media/current';

export default defineConfig({
  mdxOptions: createMarkdownOptions({ media, loadRegistry: recentRegistry }),
});
