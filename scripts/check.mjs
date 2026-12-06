import { readFile, stat, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { pages, pageDirectory } from '../src/render.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs');
async function assertNoSourceDownloads(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) await assertNoSourceDownloads(file);
    else assert.ok(!/\.(tex|zip)$/i.test(item.name), `Forbidden source download: ${file}`);
  }
}
await assertNoSourceDownloads(root);
await assertNoSourceDownloads(path.join(root, '../public'));
let links = 0;
const checkedPdfs = new Set();
for (const page of pages) {
  const file = path.join(root, pageDirectory(page), 'index.html');
  const html = await readFile(file, 'utf8');
  assert.ok(html.includes(`<html lang="${page.locale}" dir="${page.dir}">`), `${file}: wrong locale or direction`);
  assert.match(html, /data-language-switch/, `${file}: language switch missing`);
  assert.doesNotMatch(html, /(?:href|src)="[^"#]*\.(?:tex|zip)(?:#|\")/i, `${file}: source link present`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${file}: expected one h1`);
  assert.equal((html.match(/aria-current="page"/g) || []).length, 1, `${file}: expected one current navigation link`);
  assert.doesNotMatch(html, /(?:href|src)="(?:undefined|javascript:|\/assets|\/static_files)/, `${file}: unsafe or root-relative link`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, `${file}: duplicate element ids`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (/^(https?:\/\/|mailto:)/.test(href)) continue;
    const resolved = new URL(href, `https://example.test/course/${pageDirectory(page) ? pageDirectory(page) + '/' : ''}`);
    assert.ok(resolved.pathname.startsWith('/course/'), `${file}: link escapes a GitHub Pages project prefix: ${href}`);
    let target = path.resolve(root, decodeURIComponent(resolved.pathname.slice('/course/'.length)));
    if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
    assert.ok((await stat(target)).isFile(), `${file}: missing file ${href}`);
    if (resolved.hash && path.extname(target) === '.html') {
      const targetHtml = await readFile(target, 'utf8');
      assert.ok(targetHtml.includes(`id="${decodeURIComponent(resolved.hash.slice(1))}"`), `${file}: missing anchor ${href}`);
    }
    if (path.extname(target) === '.pdf' && !checkedPdfs.has(target)) {
      assert.equal((await readFile(target)).subarray(0, 5).toString(), '%PDF-', `${href}: invalid PDF`);
      checkedPdfs.add(target);
    }
    links++;
  }
}
for (const match of (await readFile(path.join(root, 'assets/styles.css'), 'utf8')).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) {
  assert.ok((await stat(path.resolve(root, 'assets', match[1]))).isFile(), `Missing CSS asset ${match[1]}`);
}
assert.ok((await stat(path.join(root, '.nojekyll'))).isFile());
const manifest = JSON.parse(await readFile(path.join(root, '../content/materials-manifest.json'), 'utf8'));
for (const item of manifest) {
  for (const directory of [root, path.join(root, '../public')]) {
    const buffer = await readFile(path.join(directory, item.path));
    assert.equal(buffer.length, item.bytes, `${item.path}: wrong file size`);
    assert.equal(createHash('sha256').update(buffer).digest('hex'), item.sha256, `${item.path}: download integrity failed`);
  }
}
console.log(`PASS: ${pages.length} pages, ${links} local links, ${checkedPdfs.size} PDFs, ${manifest.length} verified download files; nested GitHub Pages paths and CSS assets verified.`);
