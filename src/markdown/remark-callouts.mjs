import { directive } from 'micromark-extension-directive';
import { directiveFromMarkdown } from 'mdast-util-directive';
import { visit } from 'unist-util-visit';

/** What writers can type after `:::`, and the Fumadocs callout style it becomes. */
export const calloutTypes = {
  note: 'info',
  info: 'info',
  tip: 'idea',
  warning: 'warning',
  danger: 'error',
  success: 'success',
};

/**
 * Parse `:::name` blocks only.
 *
 * The standard `remark-directive` also treats any `:word` inside a sentence as
 * a directive, which would swallow text such as `A:T` or `Ps:VI`.
 */
export function remarkBlockDirectives() {
  const syntax = directive();
  const [container] = syntax.flow[58];
  const data = this.data();

  (data.micromarkExtensions ??= []).push({ flow: { 58: [container] } });
  (data.fromMarkdownExtensions ??= []).push(directiveFromMarkdown());
}

/** Turn a misspelt block back into text so its author can see the mistake. */
export function remarkUnknownCallouts() {
  return (tree) => {
    visit(tree, 'containerDirective', (node, index, parent) => {
      if (node.name in calloutTypes) return;

      const line = (value) => ({ type: 'paragraph', children: [{ type: 'text', value }] });
      parent.children.splice(index, 1, line(`:::${node.name}`), ...node.children, line(':::'));
      return index;
    });
  };
}
