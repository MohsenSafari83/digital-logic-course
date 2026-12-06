import { lstat, realpath, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';

export async function resetGeneratedOutput(root) {
  const resolvedRoot = await realpath(root);
  const output = path.join(resolvedRoot, 'docs');
  if (path.dirname(output) !== resolvedRoot || path.basename(output) !== 'docs') throw new Error('Invalid output directory');
  try {
    const info = await lstat(output);
    if (info.isSymbolicLink() || !info.isDirectory()) throw new Error('docs must be a regular generated directory');
    const actual = await realpath(output);
    if (path.relative(resolvedRoot, actual) !== 'docs') throw new Error('Output escapes the project');
    await rm(actual, { recursive: true, force: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await mkdir(output, { recursive: true });
  return output;
}
