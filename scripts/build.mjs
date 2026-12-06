import { readFile, mkdir, writeFile, cp, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, renderPage, render404, pageDirectory } from '../src/render.mjs';
import { refreshMaterials } from './materials.mjs';
import { resetGeneratedOutput } from './safe-output.mjs';
import { importAllInboxes } from './notes.mjs';
import { refreshPreviews } from './previews.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await importAllInboxes(root);
await refreshMaterials(root);
const data = JSON.parse(await readFile(path.join(root, 'content/course.json'), 'utf8'));
await refreshPreviews(root,data);
for (const item of [...data.lectures, ...data.assignments, ...data.projects]) {
  for (const file of item.files) {
    const bytes = (await stat(path.join(root, 'public', file.path))).size;
    file.size = bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }
}
const output = await resetGeneratedOutput(root);
await cp(path.join(root, 'public'), output, { recursive: true, filter: source => !/\.(tex|zip)$/i.test(source) });
await mkdir(path.join(output, 'assets'), { recursive: true });
for (const name of ['styles.css', 'client.js']) await cp(path.join(root, 'src', name), path.join(output, 'assets', name));
for (const page of pages) {
  const directory = path.join(output, pageDirectory(page));
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), renderPage(page, data));
}
await writeFile(path.join(output, '.nojekyll'), '');
await writeFile(path.join(output, '404.html'), render404('en'));
await writeFile(path.join(output, 'fa/404.html'), render404('fa'));
console.log(`Built ${pages.length} bilingual course pages; English is the default.`);
