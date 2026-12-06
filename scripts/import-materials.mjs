import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { importAllInboxes } from './notes.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),watch=args.includes('--watch');
if(args.some(arg=>!['--watch','--help'].includes(arg)))throw new Error('Use npm run materials:import or npm run materials:watch.');
if(args.includes('--help')) {
  console.log('Import PDFs from inbox/ta-notes, inbox/instructor-slides, inbox/assignments and inbox/projects.\n--watch: rebuild after files change. No commit, push or remote upload.');
  process.exit(0);
}
const build=()=>{
  const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs')],{cwd:root,stdio:'inherit'});
  if(result.status!==0)throw new Error('Site build failed.');
};
let stop=false;
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{stop=true;});
const caches=new Map(),errors=new Map();let first=true;
if(watch)console.log('Watching PDFs in all four course inboxes. Local import and rebuild only.');
do {
  let failed=false;
  try {
    const results=await importAllInboxes(root,{caches,onError:(file,error)=>{
      failed=true;
      if(errors.get(file)!==error.message)console.error(`${path.basename(file)}: ${error.message}`);
      errors.set(file,error.message);
    }});
    for(const result of results)console.log(`${result.kind} / ${result.status}: ${result.file}`);
    // Retry a failed initial build; do not mark it complete until it succeeds.
    if(first||results.some(result=>['added','updated'].includes(result.status))) {
      build();first=false;
    }
    if(failed&&!watch)process.exitCode=1;
  }catch(error){console.error(error.message);if(!watch)process.exitCode=1;}
  if(watch&&!stop)await delay(1000);
}while(watch&&!stop);
