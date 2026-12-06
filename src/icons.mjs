import { readFileSync } from 'node:fs';

const names=['home','calendar_month','library_books','assignment','developer_board','folder_open','menu','translate','school','memory','code'];
const symbols=Object.fromEntries(names.map(name=>[name,readFileSync(new URL(`../public/assets/google-symbols/${name}.svg`,import.meta.url),'utf8')]));
export const navigationSymbols={home:'home',schedule:'calendar_month',lectures:'library_books',assignments:'assignment',projects:'developer_board',materials:'folder_open'};
export function icon(name) {
  if(!symbols[name])throw new Error(`Unknown Google symbol: ${name}`);
  return symbols[name].replace('<svg ', '<svg class="google-icon" aria-hidden="true" focusable="false" ').replace(/fill="#[a-fA-F0-9]+"/g,'fill="currentColor"');
}
