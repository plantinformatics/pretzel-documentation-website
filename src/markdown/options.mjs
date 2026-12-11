import { remarkDirectiveAdmonition } from 'fumadocs-core/mdx-plugins/remark-directive-admonition';
import { createHeadingSlug, remarkPageTitle } from './heading-slug.mjs';
import { calloutTypes, remarkBlockDirectives, remarkCallouts } from './remark-callouts.mjs';
import { rehypeHtml } from './rehype-html.mjs';
import { rehypeMediaSize } from './rehype-media-size.mjs';

/**
 * How pages are turned from Markdown into HTML.
 *
 * @param {{ media: Record<string, { width?: number, height?: number }> }} options
 * @returns {Exclude<NonNullable<Parameters<typeof import('fumadocs-mdx/config').applyMdxPreset>[0]>, { preset: 'minimal' }>}
 */
export function createMarkdownOptions({ media }) {
  return {
    remarkHeadingOptions: { slug: createHeadingSlug() },
    // images live on Vercel Blob: their sizes come from media.json, not from the network
    remarkImageOptions: false,
    // search shows the text of a contact link, as it does for other links
    remarkStructureOptions: { filterElement: (node) => node.name !== 'ContactLink' },
    rehypeCodeOptions: { fallbackLanguage: 'plaintext' },
    remarkPlugins: (defaults) => [
      remarkPageTitle,
      remarkBlockDirectives,
      remarkCallouts,
      [remarkDirectiveAdmonition, { types: calloutTypes }],
      ...defaults,
    ],
    rehypePlugins: (defaults) => [rehypeHtml, [rehypeMediaSize, { media }], ...defaults],
  };
}
