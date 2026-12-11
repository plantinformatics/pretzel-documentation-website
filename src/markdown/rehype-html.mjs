import { raw } from 'hast-util-raw';
import { SKIP, visit } from 'unist-util-visit';

const passThrough = [
  'mdxFlowExpression',
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
  'mdxTextExpression',
  'mdxjsEsm',
  'codeBlock',
];

/**
 * Render HTML typed into a plain Markdown page (links, video embeds).
 *
 * Code blocks are set aside while the HTML is parsed, because parsing would
 * discard their titles.
 */
export function rehypeHtml() {
  return (tree) => {
    let hasHtml = false;
    visit(tree, 'raw', () => {
      hasHtml = true;
      return false;
    });
    if (!hasHtml) return;

    visit(tree, { tagName: 'pre' }, (node, index, parent) => {
      parent.children[index] = { type: 'codeBlock', node };
      return SKIP;
    });
    const parsed = raw(tree, { passThrough });
    visit(parsed, 'codeBlock', ({ node }, index, parent) => {
      parent.children[index] = node;
      return SKIP;
    });
    return parsed;
  };
}
