import { remarkDirectiveAdmonition } from 'fumadocs-core/mdx-plugins/remark-directive-admonition';
import { createHeadingSlug, remarkPageTitle } from './heading-slug.mjs';
import { calloutTypes, remarkBlockDirectives, remarkCallouts } from './remark-callouts.mjs';
import { remarkMediaNames } from './remark-media-names.mjs';
import { rehypeMediaSize } from './rehype-media-size.mjs';

/**
 * How pages are turned from Markdown into HTML.
 *
 * @param {{
 *   media: Record<string, { width?: number, height?: number }>,
 *   loadRegistry: Parameters<typeof remarkMediaNames>[0]['loadRegistry'],
 * }} options
 * @returns {Exclude<NonNullable<Parameters<typeof import('fumadocs-mdx/config').applyMdxPreset>[0]>, { preset: 'minimal' }>}
 */
export function createMarkdownOptions({ media, loadRegistry }) {
  return {
    remarkHeadingOptions: { slug: createHeadingSlug() },
    // images live on Vercel Blob: their sizes come from our lists of files, not from each image
    remarkImageOptions: false,
    // search shows the text of a contact link, as it does for other links
    remarkStructureOptions: { filterElement: (node) => node.name !== 'ContactLink' },
    rehypeCodeOptions: { fallbackLanguage: 'plaintext' },
    remarkPlugins: (defaults) => [
      [remarkMediaNames, { loadRegistry }],
      remarkPageTitle,
      remarkBlockDirectives,
      remarkCallouts,
      [remarkDirectiveAdmonition, { types: calloutTypes }],
      ...defaults,
    ],
    rehypePlugins: (defaults) => [[rehypeMediaSize, { media }], ...defaults],
  };
}
