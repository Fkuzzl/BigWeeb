import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pages = [
  'index.html',
  'games/index.html',
  'games/snake/index.html',
  'games/pinball/index.html',
  'games/breakout/index.html',
  'games/minesweeper/index.html',
  'games/2048/index.html',
  'marksix/index.html',
];

test('every public page carries the BigWeeb browser identity', async () => {
  for (const page of pages) {
    const html = await readFile(resolve(root, page), 'utf8');
    assert.match(html, /<title>[^<]*BigWeeb[^<]*<\/title>/, `${page} needs a BigWeeb title`);
    assert.match(html, /rel="icon"[^>]*favicon\.svg/, `${page} needs the favicon`);
    assert.match(html, /rel="apple-touch-icon"[^>]*apple-touch-icon\.png/, `${page} needs the touch icon`);
    assert.match(html, /name="theme-color" content="#f3efe5"/, `${page} needs the theme color`);
  }
});

test('homepage sharing metadata uses a correctly sized social image', async () => {
  const html = await readFile(resolve(root, 'index.html'), 'utf8');
  assert.match(html, /property="og:image" content="https:\/\/bigweeb\.pages\.dev\/assets\/bigweeb-social\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /rel="canonical" href="https:\/\/bigweeb\.pages\.dev\/"/);

  const image = await readFile(resolve(root, 'assets/bigweeb-social.png'));
  assert.equal(image.subarray(1, 4).toString(), 'PNG');
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});
