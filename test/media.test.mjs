import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findStrayMedia, pathProblem } from '../scripts/lib/media.mjs';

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

test('an image in the media list is fine', () => {
  assert.deepEqual(findStrayMedia('![A](https://store.example/images/a.png)', media), []);
});

test('images from anywhere else are found, however they are written', () => {
  const page = [
    '![A](https://github.com/user-attachments/assets/1)',
    '<img width="4" src="https://example.org/b.png" />',
    '![C](./c.png "title")',
    '![D [d] d](d.png)',
    '<img src=e.png>',
    '![F][f]',
    '',
    '[f]: f.png',
  ].join('\n');
  assert.deepEqual(findStrayMedia(page, media).sort(), [
    './c.png',
    'd.png',
    'e.png',
    'f.png',
    'https://example.org/b.png',
    'https://github.com/user-attachments/assets/1',
  ]);
});

test('downloads left on the old hosts are found', () => {
  const page =
    '[Manual](https://pretzel-images-public.s3.ap-southeast-2.amazonaws.com/m.pdf) <Card href="https://github.com/user-attachments/files/2/x.csv" />';
  assert.equal(findStrayMedia(page, media).length, 2);
});

test('ordinary links, comments and code samples are ignored', () => {
  const page = [
    '[Site](https://example.org/) [Repo](https://github.com/plantinformatics/pretzel)',
    '<!-- ![A](https://example.org/a.png) -->',
    '```md',
    '![A](https://example.org/a.png)',
    '```',
    'Type `![A](https://example.org/a.png)` to add one.',
  ].join('\n');
  assert.deepEqual(findStrayMedia(page, media), []);
});

test('a link to our own store that was never uploaded is found', () => {
  const url = 'https://abc.public.blob.vercel-storage.com/downloads/upload-templates/x.xlsx';
  assert.deepEqual(findStrayMedia(`[X](${url})`, media), [url]);
});
