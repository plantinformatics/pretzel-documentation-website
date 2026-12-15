import type { Expression, Program } from 'estree';
import type { Root } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';
import { type Files, type MediaSizes, strayMedia } from '../../scripts/lib/find-media.mjs';
import { nameIn } from '../../scripts/lib/media.mjs';
import { unknownName } from '../markdown/remark-media-names.mjs';
import type { Problem } from './types';

// HTML that pages can use. Anything else has a component or a Markdown equivalent.
const htmlTags = ['a', 'br', 'code', 'details', 'em', 'kbd', 'strong', 'sub', 'summary', 'sup'];

export class PageProblems extends Error {
  constructor(public problems: Problem[]) {
    super('The page has problems');
  }
}

/**
 * Only allow components from the list, with plain values. A page can't contain
 * code, so previewing one never runs any. Its images have to be in our store.
 */
export function remarkCheckPage({ components, media, files }: { components: string[]; media: MediaSizes; files?: Files }) {
  return (tree: Root, file: VFile) => {
    const problems: Problem[] = [];

    visit(tree, (node) => {
      const report = (message: string) =>
        problems.push({ message, line: node.position?.start.line });

      if (node.type === 'mdxjsEsm') {
        report('Lines can’t start with “import” or “export”. Change the first word, or delete the line.');
      }
      if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
        // a hidden note, such as {/* note */}, has no code in it
        if (node.data?.estree?.body.length !== 0) {
          report('Curly brackets have a special meaning. To show one, type \\{ instead of {.');
        }
      }
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        const { name } = node;
        if (!name || !(components.includes(name) || htmlTags.includes(name))) {
          report(
            name
              ? `There’s no block called <${name}>. Check its spelling and capital letters.`
              : 'An empty <> tag isn’t allowed. To show the symbol, type \\<.',
          );
          return;
        }
        if (name === 'Tabs') checkTabs(node, report);
        for (const attribute of node.attributes) {
          if (attribute.type === 'mdxJsxExpressionAttribute') {
            report(`<${name}> has a setting in curly brackets with no name.`);
          } else if (/^on|^style$|^dangerously|^ref$/i.test(attribute.name)) {
            report(`<${name}> can’t have the setting “${attribute.name}”.`);
          } else if (
            attribute.value &&
            typeof attribute.value === 'object' &&
            !isPlain(attribute.value.data?.estree)
          ) {
            report(`The setting “${attribute.name}” of <${name}> has to be plain text or a list.`);
          }
        }
      }
    });

    for (const { url, line, isImage } of strayMedia(tree, media, files)) {
      const name = nameIn(url);
      if (name !== undefined) {
        const message = files ? unknownName(name) : 'The list of images and files couldn’t be loaded, so this name can’t be checked. Wait a minute, then change something to try again.';
        problems.push({ message, line });
        continue;
      }
      const message = isImage
        ? `This image isn’t in our image store: ${url} – choose Image above, then “Upload an image”, and use that instead.`
        : `This file isn’t in our file store: ${url} – choose Download above, then “Upload a file”, and use that instead.`;
      problems.push({ message, line });
    }
    problems.sort((a, b) => (a.line ?? 0) - (b.line ?? 0));

    if (problems.length > 0) throw new PageProblems(problems);
    file.data.checked = true;
  };
}

/** Tabs are told apart by their titles, so two the same would stop the page working. */
function checkTabs(tabs: MdxJsxFlowElement | MdxJsxTextElement, report: (message: string) => void) {
  const items = tabs.attributes.find((attribute) => attribute.type === 'mdxJsxAttribute' && attribute.name === 'items');
  if (!items?.value || typeof items.value !== 'object') return;
  const [statement] = items.value.data?.estree?.body ?? [];
  if (statement?.type !== 'ExpressionStatement' || statement.expression.type !== 'ArrayExpression') return;

  const used = new Set<string>();
  for (const item of statement.expression.elements) {
    if (item?.type !== 'Literal') continue;
    const title = String(item.value);
    // the tabs ignore capitals and the size of spaces too
    const key = title.toLowerCase().replace(/\s+/g, '-');
    if (used.has(key)) report(`Two tabs are called “${title}”. Give each tab a different title, here and in its <Tab> below.`);
    used.add(key);
  }
}

/** Whether a setting is only text, numbers and lists of them. */
function isPlain(program?: Program | null) {
  const [statement, ...others] = program?.body ?? [];
  return others.length === 0 && statement?.type === 'ExpressionStatement' && plain(statement.expression);

  function plain(node: Expression): boolean {
    switch (node.type) {
      case 'Literal':
        return true;
      case 'ArrayExpression':
        return node.elements.every((item) => item && item.type !== 'SpreadElement' && plain(item));
      case 'ObjectExpression':
        return node.properties.every(
          (property) =>
            property.type === 'Property' &&
            property.kind === 'init' &&
            !property.computed &&
            !property.method &&
            !property.shorthand &&
            plain(property.value as Expression),
        );
      default:
        return false;
    }
  }
}

/** Explain a syntax error to someone who doesn't write code. */
export function explain(reason: string): string {
  const unclosed = /Expected a closing tag for `<(\S*)>`/.exec(reason);
  if (unclosed) return `<${unclosed[1]}> is never closed. Add </${unclosed[1]}> after it.`;

  const unopened = /Unexpected closing (?:tag `<\/(\S*)>`|slash)/.exec(reason);
  if (unopened) {
    return unopened[1]
      ? `</${unopened[1]}> doesn’t match the tag before it. Check that every block is closed in order.`
      : 'There’s a closing tag without an opening tag before it.';
  }
  if (/import\/exports/.test(reason)) {
    return 'Lines can’t start with “import” or “export”. Change the first word, or delete the line.';
  }
  if (/expression|closing brace/.test(reason)) {
    return 'Curly brackets have a special meaning. To show one, type \\{ instead of {.';
  }
  if (/in comment|`!`|before name/.test(reason)) {
    return 'There’s a < that doesn’t start a block. To show one, type \\< instead. To hide a note, use {/* note */}.';
  }
  if (/name|attribute|tag|`>`/.test(reason)) {
    return 'There’s a mistake in a tag here. Check its quotes and brackets, such as <Card title="Example">.';
  }
  return reason;
}
