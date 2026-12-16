import { CompletionContext } from '@codemirror/autocomplete';
import { EditorState } from '@codemirror/state';
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { blocks, type Field, type Values } from '../src/builder/blocks';
import { compilePage } from '../src/builder/compile';
import { padBlock, toggleLines } from '../src/builder/insert';
import { pageLanguage } from '../src/builder/language';
import { changeSetting, githubUrl, joinPage, splitPage, suggestFileName, readSetting } from '../src/builder/page-file';
import { createSuggestions } from '../src/builder/suggest';
import { suggestUploadName, uploadKind, uploadPath } from '../src/builder/upload';
import { pageComponents } from '../src/components/mdx';
import type { Registry } from '../src/media/types';
import { mediaAddress, storeHost } from '../scripts/lib/media.mjs';

const components = Object.keys(pageComponents);
const pages = globSync('content/docs/**/*.mdx').map((path) => [path, readFileSync(path, 'utf8')]);
// a stand-in for the list, as `bun run check:media` checks the names against the real one
const registry: Registry = {
  files: Object.fromEntries(
    pages.flatMap(([, text]) =>
      [...text.matchAll(/media:([\w/-]+)/g)].map(([, name]) => [name, { versions: [{ url: `https://${storeHost}/images/shared/a.png`, width: 4, height: 3 }] }]),
    ),
  ),
};
const check = (body: string) => compilePage({ title: 'Test', body }, components, registry);

/** The problems with a page, with where they are. */
async function problems(body: string) {
  return (await check(body)).problems.map(({ line, message }) => `${line}: ${message}`).join('\n');
}

function findBlock(name: string) {
  const block = blocks.find((block) => block.name === name);
  assert.ok(block, name);
  return block;
}

test('every published page can be opened in the builder', async () => {
  for (const [path, text] of pages) {
    const { title, body } = splitPage(text);
    const preview = await compilePage({ title, body }, components, registry);
    assert.deepEqual({ path, ...preview, code: undefined }, { path, code: undefined, problems: [] });
  }
});

test('opening and saving a page changes nothing', () => {
  for (const [path, text] of pages) {
    assert.equal(joinPage(splitPage(text)).trim(), text.trim().replace(/^(---\n[\s\S]*?\n---)\n+/, '$1\n\n'), path);
  }
});

test('changing the title keeps the other settings', () => {
  const page = splitPage("---\ntitle: 'It''s old'\nfull: true\n---\n\nText\n");
  assert.equal(page.title, "It's old");
  assert.equal(joinPage({ ...page, title: 'New: "$&"' }), '---\ntitle: "New: \\"$&\\""\nfull: true\n---\n\nText\n');
});

test('settings can be added, changed and removed, keeping the others', () => {
  const all = "title: A\ndescription: 'It''s old'\nfull: true";
  assert.equal(readSetting(all, 'description'), "It's old");
  assert.equal(changeSetting(all, 'description', 'New: "$&"'), 'title: A\ndescription: "New: \\"$&\\""\nfull: true');
  assert.equal(changeSetting(all, 'description', ''), 'title: A\nfull: true');
  assert.equal(changeSetting(all, 'full', false), "title: A\ndescription: 'It''s old'");
  assert.equal(changeSetting('title: A', 'hideTitle', true), 'title: A\nhideTitle: true');
  assert.equal(changeSetting('', 'full', true), 'full: true');
  assert.equal(changeSetting('description: >\n  Two\n  lines\nfull: true', 'description', 'One'), 'description: "One"\nfull: true');
});

test('a new page gets a title', () => {
  assert.equal(joinPage({ title: 'A', settings: '', body: 'B' }), '---\ntitle: "A"\n---\n\nB\n');
});

test('every block in the menu works, including with symbols in its text', async () => {
  const fill = (fields: Field[], text: string): Values =>
    Object.fromEntries(
      fields.map(({ name, type, choices, initial }) => [
        name,
        choices ? Object.keys(choices)[0] : type === 'number' ? '2' : type === 'icon' ? 'book' : type === 'image' ? Object.keys(registry.files).map(mediaAddress)[0] : type === 'page' || type === 'file' ? '/Pretzel/' : (initial ?? text),
      ]),
    );
  for (const block of blocks) {
    for (const text of ['Plain', 'A "quoted" & [bracketed] title']) {
      const items = Array.from({ length: block.items?.start ?? 0 }, (_, index) => fill(block.items!.fields, `${text} ${index + 1}`));
      const body = `Before\n\n${block.write(fill(block.fields, text), items)}\n\nAfter`;
      assert.equal(await problems(body), '', `${block.name}:\n${body}`);
    }
  }
});

test('a video link becomes its id', () => {
  const write = (link: string) => findBlock('Video').write({ link, title: 'T' }, []);
  const video = '<YouTube id="Eg2wYKHsvN4" title="T" />';
  assert.equal(write('https://www.youtube.com/watch?v=Eg2wYKHsvN4&t=3'), video);
  assert.equal(write('https://youtu.be/Eg2wYKHsvN4?si=abc'), video);
});

test('mistakes are explained, with their line', async () => {
  assert.match(await problems('Fine\n\nSet {x} here'), /^3: Curly brackets/);
  assert.match(await problems('Open { here'), /^1: Curly brackets/);
  assert.equal(await problems('P < 0.05'), '');
  assert.match(await problems('if x <5'), /^1: There’s a </);
  assert.match(await problems('<!-- note -->'), /^1: There’s a </);
  assert.match(await problems('<Cards>\n\ntext'), /<Cards> is never closed/);
  assert.match(await problems('text\n\n</Cards>'), /^3: .*closing tag/);
  assert.match(await problems('<Cardz />'), /^1: There’s no block called <Cardz>/);
  assert.match(await problems('import things from here'), /^1: Lines can’t start/);
  assert.match(await problems('<Card title="a />'), /mistake in a tag/);
});

test('code never reaches the preview', async () => {
  for (const body of [
    'export const a = alert(1)',
    '{alert(1)}',
    '<Card title={alert(1)} />',
    '<Card {...window} />',
    '<Card title={`${alert(1)}`} />',
    '<Card title={[...window]} />',
    '<Card title={{ [alert(1)]: 1 }} />',
    '<a onClick="alert(1)">x</a>',
    '<script>alert(1)</script>',
    '<iframe src="https://example.com" />',
    '<include>../../package.json</include>',
  ]) {
    const { code, problems } = await check(body);
    assert.equal(code, undefined, body);
    assert.notEqual(problems.length, 0, body);
  }
});

test('hidden notes and code samples can contain anything', async () => {
  assert.equal(await problems('{/* {a} <b> */}\n\n`{a} <b>`\n\n```js\nimport a;\n{a}\n```'), '');
});

test('images and files from elsewhere are explained, with their line', async () => {
  const image = /^3: This image isn’t in our image store.*choose Insert, Image, then Upload/;
  assert.match(await problems('Text\n\n![A](https://github.com/user-attachments/assets/1)'), image);
  assert.match(await problems('Text\n\n<img src="https://example.org/a.png" />'), image);
  assert.match(await problems('Text\n\n<Tool name="A" image="https://example.org/a" />'), image);
  assert.match(await problems('[A](https://abc.public.blob.vercel-storage.com/downloads/shared/a.pdf)'), /^1: This file isn’t in our file store.*choose Insert, Download, then Upload/);
  assert.equal(await problems('[Paper](https://journal.example/a.pdf)'), '');
});

test('file names and GitHub links follow our conventions', () => {
  assert.equal(suggestFileName(' What’s a marker? (new) '), 'Whats-a-marker-new');
  assert.match(githubUrl({ path: '', folder: 'Use-Cases', fileName: 'A' }, 'main'), /\/new\/main\/content\/docs\/Use-Cases\?filename=A\.mdx$/);
  assert.match(githubUrl({ path: 'Use-Cases/A.mdx', folder: '', fileName: '' }, 'docs/x'), /\/edit\/docs\/x\/content\/docs\/Use-Cases\/A\.mdx$/);
});

test('each block has its own keyboard shortcut', () => {
  assert.equal(new Set(blocks.map(({ shortcut }) => shortcut)).size, blocks.length);
});

test('blocks get blank lines around them', () => {
  assert.equal(padBlock('', 'X', ''), 'X\n');
  assert.equal(padBlock('a', 'X', 'b'), '\n\nX\n\n');
  assert.equal(padBlock('a\n', 'X', '\nb'), '\nX\n');
  assert.equal(padBlock('a\n\n', 'X', '\n\nb'), 'X');
});

test('list buttons turn lists on and off', () => {
  assert.equal(toggleLines('a\nb', (i) => `${i + 1}. `, /^\d+\. /), '1. a\n2. b');
  assert.equal(toggleLines('1. a\n2. b', (i) => `${i + 1}. `, /^\d+\. /), 'a\nb');
});

/** The coloured parts of a page, such as `PageTagName: Card`. */
function parts(text: string) {
  const found: string[] = [];
  pageLanguage.language.parser.parse(text).iterate({
    enter: ({ name, from, to }) => void (/^Page\w|^StrongEmphasis|^CodeBlock/.test(name) && found.push(`${name}: ${text.slice(from, to)}`)),
  });
  return found;
}

test('tags are coloured, with the Markdown inside them', () => {
  assert.deepEqual(parts('<Card icon="book" items={["a > b", {c: 1}]}>\n    **Bold**\n</Card>').slice(1), [
    'PageTagBracket: <',
    'PageTagName: Card',
    'PageTagSetting: icon',
    'PageTagValue: "book"',
    'PageTagSetting: items',
    'PageTagValue: {["a > b", {c: 1}]}',
    'PageTagBracket: >',
    'StrongEmphasis: **Bold**',
    'PageTag: </Card>',
    'PageTagBracket: </',
    'PageTagName: Card',
    'PageTagBracket: >',
  ]);
  assert.deepEqual(parts('a < b, `<Card>` and {1}'), []);
});

test('callouts and hidden notes are coloured', () => {
  assert.deepEqual(parts(':::note[Title]\n- Text\n:::'), ['PageCallout: :::note[Title]', 'PageCallout: :::']);
  assert.deepEqual(parts('Text :::note'), []);
  assert.deepEqual(parts('{/* <Task> */}'), ['PageNote: {/* <Task> */}']);
});

const suggest = createSuggestions({
  pages: [
    { title: 'Pretzel', url: '/Pretzel/' },
    { title: 'Search for accessions', url: '/Genolink/user-guide/search-accessions/' },
  ],
  files: [
    { name: 'shared/wheat', path: 'images/home/shared/wheat-v2.png' },
    { name: '2026-abts/manual', path: 'downloads/workshops/2026-abts/manual.pdf' },
  ],
  components: ['Card', 'Cards'],
  settings: { icon: ['book'] },
  callouts: { note: 'Note' },
});

/** Where the suggestions start, and what they are, at the end of some text. */
async function suggestions(text: string) {
  const state = EditorState.create({ doc: text, extensions: pageLanguage });
  const result = await suggest(new CompletionContext(state, text.length, false));
  return result && `${text.slice(result.from)}: ${result.options.map(({ label }) => label).join(' ')}`;
}

test('links, images, tags and callouts have suggestions', async () => {
  const search = '/Genolink/user-guide/search-accessions/';
  assert.equal(await suggestions('[a]('), `: /Pretzel/ ${search} 2026-abts/manual`);
  assert.equal(await suggestions('[a](/Pre'), '/Pre: /Pretzel/');
  assert.equal(await suggestions('[a](accessions'), `accessions: ${search}`);
  assert.equal(await suggestions('<Card title="A" href="/gen'), `/gen: ${search}`);
  assert.equal(await suggestions('![a](whe'), 'whe: shared/wheat');
  assert.equal(await suggestions('![a](media:shared/w'), 'media:shared/w: shared/wheat');
  assert.equal(await suggestions('![a](wheat-v2'), 'wheat-v2: shared/wheat');
  assert.equal(await suggestions('![a](manual'), null);
  assert.equal(await suggestions('<Tool name="A" image="'), ': shared/wheat');
  assert.equal(await suggestions('<Logos src="'), ': shared/wheat');
  assert.equal(await suggestions('[a](manual'), 'manual: 2026-abts/manual');
  assert.equal(await suggestions('<Card href="media:2026'), 'media:2026: 2026-abts/manual');
  assert.equal(await suggestions('<Card icon="'), ': book');
  assert.equal(await suggestions('<Ca'), 'Ca: Card Cards');
  assert.equal(await suggestions(':::'), ': note');
});

test('ordinary text and code have no suggestions', async () => {
  for (const text of ['Some text', '[a](/Pretzel/) more', '```\n<Ca', '[a](https://example.com', '<Card title="Pre']) {
    assert.equal(await suggestions(text), null, text);
  }
});

test('tabs with the same title are explained, as they stop the page working', async () => {
  const tabs = (...titles: string[]) => findBlock('Tabs').write({}, titles.map((title) => ({ title, text: 'Text' })));
  assert.equal(await problems(tabs('One', 'Two')), '');
  assert.match(await problems(`Text\n\n${tabs('test', 'test')}`), /^3: Two tabs are called “test”/);
  assert.match(await problems(tabs('Step 1', 'step  1')), /^1: Two tabs/);
});

test('uploads are kept with their page, or shared if it has no folder', () => {
  assert.equal(uploadPath('image', 'Pretzel/Basic-Functions/Search-tab.mdx', 'Search results', 'png'), 'images/basic-functions/search-tab/search-results.png');
  assert.equal(uploadPath('image', 'Genolink/user-guide/troubleshooting.mdx', 'A', 'png'), 'images/genolink-user-guide/troubleshooting/a.png');
  assert.equal(uploadPath('image', 'Fairybread/user-guide/troubleshooting.mdx', 'A', 'png'), 'images/fairybread-user-guide/troubleshooting/a.png');
  assert.equal(uploadPath('image', 'Genolink/index.mdx', 'A', 'png'), 'images/shared/a.png');
  assert.equal(uploadPath('image', 'Genolink/user-guide/index.mdx', 'A', 'png'), 'images/genolink/user-guide/a.png');
  assert.equal(uploadPath('image', 'index.mdx', 'A', 'png'), 'images/shared/a.png');
  assert.equal(uploadPath('file', 'Pretzel/Use-Cases/.mdx', 'A', 'pdf'), 'downloads/pretzel/use-cases/a.pdf');
  assert.equal(uploadPath('file', 'Workshops/workshops.mdx', 'Manual', 'pdf'), 'downloads/shared/manual.pdf');
  assert.equal(suggestUploadName('Search results (2).PNG'), 'search-results-2');
  assert.equal(suggestUploadName('Screenshot 2026-12-15 at 1.39.52 pm.png'), '');
});

test('only images and documents can be uploaded', () => {
  assert.equal(uploadKind('images/shared/a.png'), 'image');
  assert.equal(uploadKind('downloads/shared/a.pdf'), 'file');
  assert.equal(uploadKind('downloads/shared/a.html'), undefined);
  assert.equal(uploadKind('other/a.png'), undefined);
});
