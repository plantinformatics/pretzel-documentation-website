import { compile } from '@mdx-js/mdx';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { findStrayMedia } from '../../scripts/lib/media.mjs';
import { createMarkdownOptions } from '../markdown/options.mjs';
import media from '../../media.json';
import { explain, PageProblems, remarkCheckPage } from './check';
import type { Preview } from './types';

/** Turn a page into JavaScript that draws it, or explain what's wrong with it. */
export async function compilePage(
  { title, body }: { title: string; body: string },
  components: string[],
): Promise<Preview> {
  const warnings = findStrayMedia(body, media).map((url) => ({
    message: `This isn’t in our image store yet, so ask for it to be moved in your pull request: ${url}`,
    line: lineOf(body, url),
  }));

  try {
    const { remarkPlugins, ...options } = await applyMdxPreset({
      ...createMarkdownOptions({ media }),
      remarkStructureOptions: false, // only needed for search
    })();
    const page = await compile(
      { value: body, data: { frontmatter: { title } } },
      {
        ...options,
        remarkPlugins: [[remarkCheckPage, { components }], ...(remarkPlugins ?? [])],
        outputFormat: 'function-body',
      },
    );
    return { code: String(page), problems: [], warnings };
  } catch (error) {
    if (error instanceof PageProblems) return { problems: error.problems, warnings };
    if (!(error instanceof Error)) throw error;

    const { reason = error.message, line } = error as Error & { reason?: string; line?: number };
    return { problems: [{ message: explain(reason), line }], warnings };
  }
}

function lineOf(text: string, part: string) {
  return text.slice(0, text.indexOf(part)).split('\n').length;
}
