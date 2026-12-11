import { defineConfig } from 'fumadocs-mdx/config';
import media from './media.json';
import { createMarkdownOptions } from './src/markdown/options.mjs';

export default defineConfig({
  mdxOptions: createMarkdownOptions({ media }),
});
