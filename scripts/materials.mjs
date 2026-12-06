import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export async function refreshMaterials(root) {
  const publicRoot = path.join(root, 'public');
  const manifest = [];
  async function visit(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    for (const entry of entries) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) { await visit(file); continue; }
      if (!/\.pdf$/i.test(entry.name)) continue;
      const buffer = await readFile(file);
      manifest.push({ path: path.relative(publicRoot, file).split(path.sep).join('/'), sha256: createHash('sha256').update(buffer).digest('hex'), bytes: buffer.length });
    }
  }
  await visit(path.join(publicRoot, 'static_files'));
  await writeFile(path.join(root, 'content/materials-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
