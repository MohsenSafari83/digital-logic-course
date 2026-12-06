import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { importPDF,importInbox } from './notes.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2),watch=args.includes('--watch'),noBuild=args.includes('--no-build');
if(args.some(a=>a.startsWith('--')&&!['--watch','--no-build','--help'].includes(a)))throw new Error('Unknown option. Use --help.');
if(args.includes('--help')) {console.log('npm run notes:import [-- path-to.pdf | folder]\nnpm run notes:watch [-- folder]\nDefault folder: inbox/ta-notes\nOptional metadata: a JSON file with the same basename as the PDF.\nNo git commit, push or remote upload is performed.');process.exit(0);}
const paths=args.filter(a=>!a.startsWith('--'));
if(paths.length>1)throw new Error('Provide one PDF file or one folder.');
const input=path.resolve(paths[0]||path.join(root,'inbox/ta-notes'));
const isFile=(await stat(input).catch(e=>{if(e.code==='ENOENT')return null;throw e;}))?.isFile();
if(watch&&isFile)throw new Error('Watch mode requires a folder.');
const build=()=>{const result=spawnSync(process.execPath,[path.join(root,'scripts/build.mjs')],{cwd:root,stdio:'inherit'});if(result.status!==0)throw new Error('Site build failed.');};
let stop=false;for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{stop=true;});
if(!watch){const results=isFile?[await importPDF(root,input)]:await importInbox(root,input);for(const r of results)console.log(`${r.status}: ${r.file}`);if(!results.length)console.log('No new PDF files found.');if(!noBuild)build();}
else {
  console.log(`Watching PDF notes in ${input}`);
  console.log('Local import and rebuild only. No commit, push or remote upload.');
  const cache=new Map(),errors=new Map();let first=true;
  while(!stop){
    try {
      const results=await importInbox(root,input,{cache,onError:(file,error)=>{if(errors.get(file)!==error.message)console.error(`Waiting/skipped ${path.basename(file)}: ${error.message}`);errors.set(file,error.message);}});
      for(const r of results){console.log(`${r.status}: ${r.file}`);errors.delete(path.join(input,r.file));}
      if(!noBuild&&(first||results.some(r=>['added','updated'].includes(r.status))))build();
      first=false;
    }catch(error){console.error(error.message);}
    if(!stop)await delay(1000);
  }
}
