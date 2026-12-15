import { globSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { createMarkdownOptions } from '../src/markdown/options.mjs';
import { storeHost } from '../scripts/lib/media.mjs';

const files = { 'page/a': { versions: [{ url: 'https://store.example/images/a.png', width: 640, height: 480 }] } };

/** Render a page the way the site does, with stand-ins for the UI components. */
async function render(source, { title } = {}) {
  const options = await applyMdxPreset(createMarkdownOptions({ loadRegistry: async () => ({ files }) }))();
  const { default: Content } = await evaluate({ value: source, data: { frontmatter: { title } } }, { ...options, ...runtime, format: 'mdx' });
  const tag = (name) => {
    const Stub = (props) => createElement(name, { 'data-type': props.type }, props.children);
    return Stub;
  };
  return renderToStaticMarkup(
    createElement(Content, {
      components: {
        CalloutContainer: tag('aside'),
        CalloutTitle: tag('strong'),
        CalloutDescription: tag('section'),
      },
    }),
  );
}

test('a note callout renders as a callout, not as literal colons', async () => {
  const html = await render(':::note\n\nAxis must be open first.\n\n:::');
  assert.match(html, /<aside data-type="info"><strong>Note<\/strong><section><p>Axis must be open first\.<\/p><\/section><\/aside>/);
});

test('a callout can have a title containing a link', async () => {
  const html = await render(':::warning[See [Yr34](/x/)]\n\nBody\n\n:::');
  assert.match(html, /<aside data-type="warning"><strong>See <a href="\/x\/">Yr34<\/a><\/strong>/);
});

test('colons inside genomics text are left alone', async () => {
  const text = 'Allele A:T at chr7A:674081462, marker Ps:VI';
  assert.match(await render(text), new RegExp(`<p>${text}</p>`));
});

test('an unknown callout name is shown as text rather than silently dropped', async () => {
  const html = await render(':::nope\n\nKeep me\n\n:::');
  assert.match(html, /:::nope.*Keep me/s);
});

test('heading links match the ones the MkDocs site published', async () => {
  const html = await render('## (Optional) Loading multiple samples \n\n## User Story 1 – Identifying\n\n## What\'s new_here?\n');
  assert.match(html, /id="optional-loading-multiple-samples"/);
  assert.match(html, /id="user-story-1-identifying"/);
  assert.match(html, /id="whats-new_here"/);
});

test('repeated headings are numbered the MkDocs way', async () => {
  const html = await render('## View results\n\n## View results\n\n## View results\n');
  assert.match(html, /id="view-results".*id="view-results_1".*id="view-results_2"/s);
});

test('a managed image gets its dimensions so the page does not jump while loading', async () => {
  const html = await render('![A](media:page/a)');
  assert.match(html, /width="640" height="480"|height="480".*width="640"/);
});

test('an address in our store stops the build, rather than losing the size of its image', async () => {
  await assert.rejects(render(`![A](https://${storeHost}/images/shared/a.png#640x480)`), /isn’t in our list/);
});

test('a code block in an unfamiliar language still renders', async () => {
  assert.match(await render('```env title="prod.env"\nA=1\n```'), /A=1/);
});

test('a heading that repeats the page title is numbered after it', async () => {
  assert.match(await render('## Setup\n', { title: 'Setup' }), /id="setup_1"/);
});

test('every page is .mdx, because components do not work in .md pages', () => {
  assert.deepEqual(globSync('content/docs/**/*.md'), []);
});
