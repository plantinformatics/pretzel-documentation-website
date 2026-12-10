import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { createMarkdownOptions } from '../src/markdown/options.mjs';

const media = { 'https://store.example/images/a.png': { width: 640, height: 480 } };

/** Render a page the way the site does, with stand-ins for the UI components. */
async function render(source, { format = 'md', title } = {}) {
  const options = await applyMdxPreset(createMarkdownOptions({ media }))();
  const { default: Content } = await evaluate({ value: source, data: { frontmatter: { title } } }, { ...options, ...runtime, format });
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

test('raw HTML in a plain Markdown page is rendered', async () => {
  const html = await render('Go to <a href="https://x.org" target="_blank">x</a> now.\n\n<iframe src="https://www.youtube.com/embed/1" allowfullscreen></iframe>');
  assert.match(html, /<a href="https:\/\/x\.org" target="_blank">x<\/a> now/);
  assert.match(html, /<iframe src="https:\/\/www\.youtube\.com\/embed\/1" allowfullscreen=""><\/iframe>/i);
});

test('raw HTML does not break callouts or code titles on the same page', async () => {
  const html = await render('a<br>b\n\n:::note\n\nhi\n\n:::\n\n```text title="Sample names"\nX\n```');
  assert.match(html, /<aside/);
  assert.match(html, /title="Sample names"/);
});

test('a managed image gets its dimensions so the page does not jump while loading', async () => {
  const html = await render('![A](https://store.example/images/a.png)');
  assert.match(html, /width="640" height="480"|height="480".*width="640"/);
});

test('a code block in an unfamiliar language still renders', async () => {
  assert.match(await render('```env title="prod.env"\nA=1\n```'), /A=1/);
});

test('a heading that repeats the page title is numbered after it', async () => {
  assert.match(await render('## Setup\n', { title: 'Setup' }), /id="setup_1"/);
});
