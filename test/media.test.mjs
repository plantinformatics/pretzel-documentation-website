import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findStrayMedia } from '../scripts/lib/find-media.mjs';
import { pathProblem, storeHost } from '../scripts/lib/media.mjs';

const media = { 'https://store.example/images/a.png': { width: 1, height: 1 } };

test('images and downloads that follow the naming scheme are accepted', () => {
  for (const path of [
    'images/use-cases/visualising-qtls/qtl-track-on-axis.png',
    'images/shared/axis-menu-v2.gif',
    'images/shared/40k-array-markers.gif',
    'images/home/pretzel-overview.gif',
    'downloads/workshops/2026-abts/workshop-manual.pdf',
    'downloads/upload-templates/qtl-template.xlsx',
  ]) {
    assert.equal(pathProblem(path), undefined, path);
  }
});

test('paths that break the naming scheme are refused', () => {
  for (const path of [
    'images/Use-Cases/page/a-name.png',
    'images/use-cases/page/My Photo.png',
    'images/a-name.png',
    'images/use-cases/a-name.png',
    'other/use-cases/page/a-name.png',
    'downloads/workshops/abts/manual.pdf',
    'images/use-cases/page/image-3.png',
    'images/use-cases/page/3.png',
    'images/use-cases/page/01-open.png',
    'images/use-cases/page/figure-3.png',
    'images/use-cases/page/step-3-open.png',
    'images/use-cases/page/a-name',
    'images/../secrets/a-name.png',
  ]) {
    assert.equal(typeof pathProblem(path), 'string', path);
  }
});

/** The addresses that would be refused in a page. */
const stray = (page) => findStrayMedia(page, media).map(({ url }) => url);

test('an image in the media list is fine', () => {
  assert.deepEqual(stray('![A](https://store.example/images/a.png)'), []);
});

test('images from anywhere else are found, however they are written', () => {
  const page = [
    '![A](https://github.com/user-attachments/assets/1)',
    '<img width="4" src="https://example.org/b.png" />',
    '![C](./c.png "title")',
    '![D [d] d](d.png)',
    '![E](data:image/png;base64,AAAA)',
    '![F][f] and <img srcSet="g.png 1x, https://store.example/images/a.png 2x" />',
    '',
    '[f]: https://example.org/f',
  ].join('\n');
  assert.deepEqual(stray(page).sort(), [
    './c.png',
    'd.png',
    'data:image/png;base64,AAAA',
    'g.png',
    'https://example.org/b.png',
    'https://example.org/f',
    'https://github.com/user-attachments/assets/1',
  ]);
});

test('images in component settings are found', () => {
  const page = [
    '<Tool image="https://example.org/a" />',
    '<Logos src="b.svg" />',
    '<Other items={[{ image: "c.png" }, { text: "d.png" }]} banner="https://example.org/e.webp?w=2" />',
    '<Card title="Open results.png" href="https://example.org/" />',
  ].join('\n\n');
  assert.deepEqual(stray(page), ['https://example.org/a', 'b.svg', 'c.png', 'https://example.org/e.webp?w=2']);
});

test('each one is found with its line, below the settings at the top', () => {
  const page = '---\ntitle: A\n---\n\nText\nand ![A](a.png)\n\n<Tool\n  name="A"\n  image="b.png"\n/>\n';
  assert.deepEqual(findStrayMedia(page, media), [
    { url: 'a.png', line: 6, isImage: true },
    { url: 'b.png', line: 10, isImage: true },
  ]);
});

test('files left on the old hosts are found', () => {
  const page = [
    '[Manual](https://pretzel-images-public.s3.ap-southeast-2.amazonaws.com/m.pdf)',
    '<Card href="https://github.com/user-attachments/files/2/x.csv" />',
    '[More](https://www.github.com/user-attachments/files/4/z.csv)',
    '[Data](http://raw.githubusercontent.com/a/b/main/x.csv)',
    'See https://github.com/user-attachments/files/3/y.csv for more.',
  ].join('\n\n');
  assert.equal(stray(page).length, 5);
});

test('every address in a srcset is checked, with or without spaces', () => {
  const ours = `https://${storeHost}/images/shared/a.png`;
  assert.deepEqual(stray(`<img srcSet="${ours} 1x,b.png 2x" />`), ['b.png']);
});

test('links to images on other sites are ordinary links', () => {
  const address = 'https://commons.example/wiki/File:Wheat.jpg';
  assert.deepEqual(stray(`[Photo](${address}) and ${address}\n\n<Card title="Photo" href="${address}" />`), []);
  assert.deepEqual(stray('[Photo](./photo.jpg)'), ['./photo.jpg']);
});

test('footnotes, tables and callouts are read as they are on the site', () => {
  const page = 'A[^1]\n\n[^1]: ![a](b.png)\n\n| A |\n| --- |\n| ![a](c.png) |\n\n:::note{#my-id}\n![a](d.png)\n:::';
  assert.deepEqual(stray(page), ['b.png', 'c.png', 'd.png']);
});

test('links to files on other sites are fine', () => {
  const page = '[Paper](https://journal.example/paper.pdf)\n\n<Card title="Paper" href="https://journal.example/paper.pdf" />';
  assert.deepEqual(stray(page), []);
});

test('ordinary links, videos, hidden notes and code samples are ignored', () => {
  const page = [
    '[Site](https://example.org/) [Repo](https://github.com/plantinformatics/pretzel)',
    '<YouTube id="Eg2wYKHsvN4" title="A" />',
    '{/* ![A](https://example.org/a.png) */}',
    '```md\n![A](https://example.org/a.png)\n```',
    'Type `![A](https://example.org/a.png)` to add one.',
  ].join('\n\n');
  assert.deepEqual(stray(page), []);
});

test('another Vercel Blob store is refused, even with a good name', () => {
  const url = 'https://abc.public.blob.vercel-storage.com/downloads/upload-templates/x.xlsx';
  assert.deepEqual(stray(`[X](${url})`), [url]);
});

test('a file in our store that breaks the naming scheme is refused', () => {
  const url = `https://${storeHost}/other/x.xlsx`;
  assert.deepEqual(stray(`[X](${url})`), [url]);
});
