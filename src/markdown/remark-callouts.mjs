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

/** Label callouts that have no title, and turn misspelt ones back into text so the author can see. */
export function remarkCallouts() {
  const line = (value, data) => ({ type: 'paragraph', data, children: [{ type: 'text', value }] });

  return (tree) => {
    visit(tree, 'containerDirective', (node, index, parent) => {
      const { name, children } = node;

      if (!(name in calloutTypes)) {
        parent.children.splice(index, 1, line(`:::${name}`), ...children, line(':::'));
        return index;
      }
      if (!children[0]?.data?.directiveLabel) {
        children.unshift(line(name[0].toUpperCase() + name.slice(1), { directiveLabel: true }));
      }
    });
  };
}
