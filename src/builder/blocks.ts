/**
 * What the page builder's Insert menu offers. To add a block, add a component to
 * `src/components/mdx.tsx`, then describe it here.
 */
import {
  ChevronsUpDown,
  Download,
  Image as ImageIcon,
  Landmark,
  LayoutGrid,
  Link2,
  type LucideIcon,
  Mail,
  MessageSquareWarning,
  SquarePlay,
  Table,
} from 'lucide-react';

export interface Field {
  name: string;
  label: string;
  hint?: string;
  /** how it's filled in. `image`, `file`, `page` and `icon` are choices from the site. */
  type?: 'text' | 'lines' | 'choice' | 'number' | 'image' | 'file' | 'page' | 'icon';
  choices?: Record<string, string>;
  initial?: string;
  optional?: boolean;
  /** starts as whatever is selected in the page */
  fromSelection?: boolean;
  /** what it has to look like, as a regular expression */
  pattern?: string;
}

export type Values = Record<string, string>;

export interface Block {
  name: string;
  description: string;
  icon: LucideIcon;
  /** the keys that open it. Each block needs its own letter. */
  shortcut: string;
  /** goes in the middle of a sentence */
  inline?: boolean;
  fields: Field[];
  /** a part that can be repeated, such as each card */
  items?: { name: string; start: number; fields: Field[] };
  write: (values: Values, items: Values[]) => string;
}

const oneLine = (text: string) => text.trim().replace(/\s+/g, ' ');

/** A setting in a tag. */
const setting = (name: string, value = '') =>
  value.trim()
    ? ` ${name}="${oneLine(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`
    : '';

/** Text inside square brackets. */
const label = (text: string) => oneLine(text).replace(/[[\]]/g, '\\$&');

const indent = (text: string, by: string) => text.trim().replace(/^(?=.)/gm, by);

function card({ title, href, icon, text }: Values) {
  const open = `  <Card${setting('icon', icon)}${setting('title', title)}${setting('href', href)}`;
  return text?.trim() ? `${open}>\n${indent(text, '    ')}\n  </Card>` : `${open} />`;
}

export const blocks: Block[] = [
  {
    name: 'Callout',
    description: 'A box that makes a note or warning stand out.',
    icon: MessageSquareWarning,
    shortcut: 'alt+shift+c',
    fields: [
      {
        name: 'type',
        label: 'Type',
        type: 'choice',
        choices: { note: 'Note', tip: 'Tip', warning: 'Warning', danger: 'Danger', success: 'Success' },
        initial: 'note',
      },
      { name: 'title', label: 'Title', hint: 'If you leave it out, the title is the type.', optional: true },
      { name: 'text', label: 'Text', type: 'lines', fromSelection: true },
    ],
    write: ({ type, title, text }) =>
      `:::${type}${title?.trim() ? `[${label(title)}]` : ''}\n${text.trim()}\n:::`,
  },
  {
    name: 'Image',
    description: 'A picture that people can open full-size.',
    icon: ImageIcon,
    shortcut: 'alt+shift+i',
    fields: [
      { name: 'src', label: 'Image', type: 'image' },
      {
        name: 'alt',
        label: 'What it shows',
        hint: 'For people who can’t see it, such as “The Search tab with three markers selected”.',
      },
    ],
    write: ({ src, alt }) => `![${label(alt)}](${src.trim()})`,
  },
  {
    name: 'Video',
    description: 'A YouTube video.',
    icon: SquarePlay,
    shortcut: 'alt+shift+v',
    fields: [
      {
        name: 'link',
        label: 'YouTube link',
        pattern: '.*(v=|youtu\\.be\\/|embed\\/|shorts\\/)[\\w\\-]{11}.*',
        hint: 'Such as https://www.youtube.com/watch?v=Eg2wYKHsvN4',
      },
      { name: 'title', label: 'What it shows', hint: 'Such as “How to search for a marker”.' },
    ],
    write: ({ link, title }) => {
      const id = /(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/.exec(link)?.[1] ?? '';
      return `<YouTube${setting('id', id)}${setting('title', title)} />`;
    },
  },
  {
    name: 'Cards',
    description: 'A grid of links.',
    icon: LayoutGrid,
    shortcut: 'alt+shift+g',
    fields: [],
    items: {
      name: 'Card',
      start: 2,
      fields: [
        { name: 'title', label: 'Title' },
        { name: 'href', label: 'Page', type: 'page', hint: 'Or a web address.' },
        { name: 'text', label: 'Text', type: 'lines', optional: true },
        { name: 'icon', label: 'Icon', type: 'icon', optional: true },
      ],
    },
    write: (_, items) => `<Cards>\n${items.map(card).join('\n')}\n</Cards>`,
  },
  {
    name: 'Download',
    description: 'A link to a file, such as a workshop manual.',
    icon: Download,
    shortcut: 'alt+shift+d',
    fields: [
      { name: 'href', label: 'File', type: 'file' },
      { name: 'title', label: 'Title' },
      { name: 'text', label: 'Text', type: 'lines', optional: true },
      { name: 'icon', label: 'Icon', type: 'icon', initial: 'download', optional: true },
    ],
    write: (values) => `<Cards>\n${card(values)}\n</Cards>`,
  },
  {
    name: 'Tabs',
    description: 'Different versions of something, shown one at a time.',
    icon: ChevronsUpDown,
    shortcut: 'alt+shift+t',
    fields: [],
    items: {
      name: 'Tab',
      start: 2,
      fields: [
        { name: 'title', label: 'Title' },
        { name: 'text', label: 'Contents', type: 'lines' },
      ],
    },
    write: (_, items) =>
      [
        `<Tabs items={${JSON.stringify(items.map(({ title }) => oneLine(title)))}}>`,
        ...items.map(({ title, text }) => `<Tab${setting('value', title)}>\n\n${text.trim()}\n\n</Tab>`),
        '</Tabs>',
      ].join('\n'),
  },
  {
    name: 'Table',
    description: 'An empty table to fill in.',
    icon: Table,
    shortcut: 'alt+shift+b',
    fields: [
      { name: 'columns', label: 'Column titles', hint: 'With commas between them.', initial: 'Name, Description' },
      { name: 'rows', label: 'Rows', type: 'number', initial: '3' },
    ],
    write: ({ columns, rows }) => {
      const titles = columns.split(',').map((title) => oneLine(title).replaceAll('|', '\\|'));
      const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
      const empty = row(titles.map((title) => ' '.repeat(title.length)));
      return [row(titles), row(titles.map(() => '---')), ...Array<string>(Number(rows)).fill(empty)].join('\n');
    },
  },
  {
    name: 'Page link',
    description: 'A link to another page.',
    icon: Link2,
    shortcut: 'alt+shift+l',
    inline: true,
    fields: [
      { name: 'href', label: 'Page', type: 'page', hint: 'Or a web address.' },
      { name: 'text', label: 'Text', fromSelection: true },
    ],
    write: ({ href, text }) => `[${label(text)}](${href.trim()})`,
  },
  {
    name: 'Contact link',
    description: 'A link to email us. The address is kept up to date for you.',
    icon: Mail,
    shortcut: 'alt+shift+e',
    inline: true,
    fields: [{ name: 'text', label: 'Text', initial: 'contact us', fromSelection: true }],
    write: ({ text }) => `<ContactLink>${oneLine(text)}</ContactLink>`,
  },
  {
    name: 'Funder logos',
    description: 'The logos of the organisations that fund our products.',
    icon: Landmark,
    shortcut: 'alt+shift+f',
    fields: [],
    write: () => '<FunderLogos />',
  },
];
