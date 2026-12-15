import { compile } from '@mdx-js/mdx';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { createMarkdownOptions } from '../markdown/options.mjs';
import media from '../../media.json';
import type { Registry } from '../media/types';
import { explain, PageProblems, remarkCheckPage } from './check';
import type { Preview } from './types';

/**
 * Turn a page into JavaScript that draws it, or explain what's wrong with it.
 * Names of images and files are looked up in `registry`, if it could be loaded.
 */
export async function compilePage(
  { title, body }: { title: string; body: string },
  components: string[],
  registry?: Registry,
): Promise<Preview> {
  try {
    const { remarkPlugins, ...options } = await applyMdxPreset({
      ...createMarkdownOptions({ media, loadRegistry: async () => registry ?? { files: {} } }),
      remarkStructureOptions: false, // only needed for search
    })();
    const page = await compile(
      { value: body, data: { frontmatter: { title } } },
      {
        ...options,
        remarkPlugins: [[remarkCheckPage, { components, media, files: registry?.files }], ...(remarkPlugins ?? [])],
        outputFormat: 'function-body',
      },
    );
    return { code: String(page), problems: [] };
  } catch (error) {
    if (error instanceof PageProblems) return { problems: error.problems };
    if (!(error instanceof Error)) throw error;

    const { reason = error.message, line } = error as Error & { reason?: string; line?: number };
    return { problems: [{ message: explain(reason), line }] };
  }
}
