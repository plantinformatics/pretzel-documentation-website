/** Colours for the page builder's text box. Pages are MDX: Markdown with tags, callouts and hidden notes. */
import { markdown } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { type Tag, tags } from '@lezer/highlight';
import { GFM, type InlineContext, type MarkdownConfig } from '@lezer/markdown';

const tag = /^<(?:\/?[A-Za-z][\w.-]*(?:\s+[\w:-]+(?:=(?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}))?)*\s*\/?)?>/;
const tagParts = /"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[</>]+|[\w.:-]+/g;
const note = /^\{\/\*[\s\S]*?\*\/\}/;
const callout = /^:::+[ \t]*[\w-]*(?:\[[^\]\n]*\])?/;

const textFrom = (context: InlineContext, position: number) => context.slice(position, context.end);

/** How pages differ from Markdown. */
export const pageSyntax: MarkdownConfig = {
  // in pages, indented text isn't code, and there can be Markdown inside a tag
  remove: ['IndentedCode', 'HTMLBlock', 'HTMLTag'],
  defineNodes: [
    { name: 'PageTag' },
    { name: 'PageTagBracket', style: tags.angleBracket },
    { name: 'PageTagName', style: tags.tagName },
    { name: 'PageTagSetting', style: tags.attributeName },
    { name: 'PageTagValue', style: tags.attributeValue },
    { name: 'PageNote', style: tags.blockComment },
    { name: 'PageCallout', style: tags.keyword },
  ],
  parseInline: [
    {
      name: 'PageTag',
      before: 'Escape',
      parse(context, next, start) {
        if (next !== 60 /* < */) return -1;
        const found = tag.exec(textFrom(context, start))?.[0];
        if (!found) return -1;

        let named = false;
        const parts = Array.from(found.matchAll(tagParts), ({ 0: part, index }) => {
          const name = /^[</>]/.test(part) ? 'Bracket' : /^["'{]/.test(part) ? 'Value' : named ? 'Setting' : 'Name';
          if (name === 'Name') named = true;
          return context.elt(`PageTag${name}`, start + index, start + index + part.length);
        });
        return context.addElement(context.elt('PageTag', start, start + found.length, parts));
      },
    },
    {
      name: 'PageNote',
      before: 'Escape',
      parse(context, next, start) {
        const found = next === 123 /* { */ && note.exec(textFrom(context, start));
        return found ? context.addElement(context.elt('PageNote', start, start + found[0].length)) : -1;
      },
    },
    {
      name: 'PageCallout',
      before: 'Escape',
      parse(context, next, start) {
        if (next !== 58 /* : */ || !/(^|\n)[ \t]*$/.test(context.slice(context.offset, start))) return -1;
        const found = callout.exec(textFrom(context, start));
        return found ? context.addElement(context.elt('PageCallout', start, start + found[0].length)) : -1;
      },
    },
  ],
};

const colors: [Tag | Tag[], string][] = [
  [tags.heading, 'font-bold text-fd-foreground'],
  [tags.strong, 'font-bold'],
  [tags.emphasis, 'italic'],
  [tags.strikethrough, 'line-through'],
  [tags.quote, 'italic'],
  [[tags.processingInstruction, tags.contentSeparator, tags.labelName], 'text-fd-muted-foreground'],
  [tags.link, 'text-blue-700 dark:text-blue-300'],
  [[tags.url, tags.string], 'text-teal-700 dark:text-teal-300'],
  [tags.monospace, 'text-rose-700 dark:text-rose-300'],
  [tags.angleBracket, 'text-fd-muted-foreground'],
  [tags.tagName, 'font-semibold text-orange-700 dark:text-orange-300'],
  [tags.attributeName, 'text-violet-700 dark:text-violet-300'],
  [tags.attributeValue, 'text-teal-700 dark:text-teal-300'],
  [tags.keyword, 'font-semibold text-sky-700 dark:text-sky-300'],
  [tags.blockComment, 'italic text-fd-muted-foreground'],
];

// without Markdown's own suggestions, which are for HTML
export const pageLanguage = markdown({ extensions: [GFM, pageSyntax], completeHTMLTags: false });
export const pageColors = syntaxHighlighting(HighlightStyle.define(colors.map(([tag, name]) => ({ tag, class: name }))));
