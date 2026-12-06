import { readFile,writeFile,mkdir,rename,open,unlink,readdir,stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const exists=async file=>{try{return await stat(file);}catch(e){if(e.code==='ENOENT')return null;throw e;}};
const localized=(value,locale,fallback)=>typeof value==='string'?value:(value?.[locale]??fallback);
export const materialKinds={
  ta:{collection:'lectures',folder:'ta-notes',en:'TA Handout',fa:'جزوهٔ دستیار آموزشی',kindEn:'TA notes',kindFa:'جزوهٔ TA'},
  instructor:{collection:'lectures',folder:'instructor-slides',en:'Instructor Slides',fa:'اسلایدهای استاد',kindEn:'Instructor slides',kindFa:'اسلایدهای استاد'},
  assignment:{collection:'assignments',folder:'assignments',en:'Assignment',fa:'تکلیف',kindEn:'Assignment',kindFa:'تکلیف'},
  project:{collection:'projects',folder:'projects',en:'Mini-project',fa:'مینی‌پروژه',kindEn:'Project',kindFa:'پروژه'}
};
async function lock(root,action) {
  const file=path.join(root,'.notes-import.lock');let handle;
  try {handle=await open(file,'wx');}
  catch(error) {
    if(error.code!=='EEXIST')throw error;
    const owner=Number(await readFile(file,'utf8').catch(()=>0));
    let active=true;
    try {if(owner>0)process.kill(owner,0);else active=false;} catch(e){if(e.code==='ESRCH')active=false;}
    if(active)throw new Error('Another notes import is running. Try again shortly.');
    await unlink(file);handle=await open(file,'wx');
  }
  await handle.writeFile(String(process.pid));
  try{return await action();}finally{await handle.close();await unlink(file);}
}
function safePDFPath(root,relative) {
  const base=path.resolve(root,'public'),result=path.resolve(base,relative);
  if(!result.startsWith(base+path.sep)||path.extname(result).toLowerCase()!=='.pdf')throw new Error('Invalid PDF destination');
  return result;
}
export async function importPDF(root,input,{kind='ta'}={}) {
  const spec=materialKinds[kind];
  if(!spec)throw new Error('Unknown material kind. Use ta, instructor, assignment or project.');
  root=path.resolve(root);input=path.resolve(input);
  if(path.extname(input).toLowerCase()!=='.pdf')throw new Error('Only PDF files can be imported.');
  const buffer=await readFile(input);
  const eof=buffer.lastIndexOf(Buffer.from('%%EOF'));
  if(buffer.subarray(0,5).toString()!=='%PDF-'||eof<0||eof<buffer.length-4096)throw new Error('Not a complete PDF; wait for copying to finish.');
  const name=path.basename(input),sourceKey=name.normalize('NFC').toLowerCase();
  const sidecar=input.slice(0,-path.extname(input).length)+'.json';
  let metadata={};
  if(await exists(sidecar))metadata=JSON.parse(await readFile(sidecar,'utf8'));
  if(!metadata||Array.isArray(metadata)||typeof metadata!=='object')throw new Error('The metadata file must contain a JSON object.');
  for(const field of ['week','session','number','order','previewPage'])if(metadata[field]!==undefined&&(!Number.isInteger(metadata[field])||metadata[field]<1))throw new Error(`${field} must be a positive integer.`);
  if(metadata.language&&!['en','fa','unspecified'].includes(metadata.language))throw new Error('PDF language must be en, fa or unspecified.');
  for(const field of ['title','description'])for(const locale of ['en','fa']) {
    const value=localized(metadata[field],locale,undefined);
    if(value!==undefined&&typeof value!=='string')throw new Error(`${field}.${locale} must be text.`);
  }
  for(const locale of ['en','fa'])if(metadata.tags?.[locale]!==undefined&&(!Array.isArray(metadata.tags[locale])||metadata.tags[locale].some(x=>typeof x!=='string')))throw new Error(`tags.${locale} must be an array of text.`);
  return lock(root,async()=>{
    const config=path.join(root,'content/course.json'),data=JSON.parse(await readFile(config,'utf8'));
    const records=data[spec.collection]??=[];
    const matchesKind=note=>(note.sourceKind||'ta')===kind;
    const digest=hash(buffer);
    let existing=records.find(note=>matchesKind(note)&&note.importSource?.normalize('NFC').toLowerCase()===sourceKey);
    if(!existing) {
      for(const note of records.filter(matchesKind)) {
        const pdf=note.files?.find(f=>f.type==='pdf');
        if(pdf&&await exists(safePDFPath(root,pdf.path))&&hash(await readFile(safePDFPath(root,pdf.path)))===digest)return {status:'duplicate',id:note.id,file:name};
      }
    }
    const suffix=hash(Buffer.from(sourceKey)).slice(0,10);
    const stem=path.basename(name,path.extname(name)).replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'ta-note';
    const relative=existing?.files?.find(f=>f.type==='pdf')?.path||`static_files/${spec.folder}/${stem}-${suffix}.pdf`;
    const destination=safePDFPath(root,relative);
    const guessedWeek=Number(name.match(/week[_ -]?(\d+)/i)?.[1])||undefined;
    const guessedSession=Number(name.match(/session[_ -]?(\d+)/i)?.[1])||undefined;
    const week=metadata.week??existing?.week??guessedWeek,session=metadata.session??existing?.session??guessedSession;
    const numberPattern=kind==='project'?/(?:mp|mini[_ -]?project|project)[_ -]?(\d+)/i:/(?:hw|homework|assignment)[_ -]?(\d+)/i;
    const number=metadata.number??existing?.number??(Number(name.match(numberPattern)?.[1])||undefined);
    const isProjectGuide=kind==='project'&&!number&&/(?:guide|راهنما)/i.test(name);
    const englishFallback=isProjectGuide?'Mini-project Guide':['assignment','project'].includes(kind)?`${spec.en}${number?' '+number:''}`:week?`${spec.en} — Week ${week}`:session?`${spec.en} — Session ${session}`:stem.replace(/[_-]+/g,' ');
    const en={...(existing?.translations?.en||{}),title:localized(metadata.title,'en',existing?.translations?.en?.title||englishFallback),description:localized(metadata.description,'en',existing?.translations?.en?.description||`${spec.kindEn} in PDF format.`),kind:existing?.translations?.en?.kind||spec.kindEn,tags:metadata.tags?.en??existing?.translations?.en?.tags??[]};
    const persianFallback=isProjectGuide?'راهنمای مینی‌پروژه‌ها':`${spec.fa}${['assignment','project'].includes(kind)?(number?' '+number:''):week?' — هفتهٔ '+week:session?' — جلسهٔ '+session:''}`;
    const note={...(existing||{}),id:existing?.id||`${kind}-${suffix}`,title:localized(metadata.title,'fa',existing?.title||persianFallback),description:localized(metadata.description,'fa',existing?.description||`فایل PDF ${spec.fa}.`),kind:existing?.kind||spec.kindFa,sourceKind:kind,documentLanguage:metadata.language??existing?.documentLanguage??'unspecified',importSource:name,tags:metadata.tags?.fa??existing?.tags??[],translations:{...(existing?.translations||{}),en},files:[{type:'pdf',label:'PDF',path:relative}]};
    if(week)note.week=week;if(session)note.session=session;
    if(number)note.number=number;if(metadata.order)note.order=metadata.order;
    if(metadata.previewPage)note.previewPage=metadata.previewPage;
    const oldBuffer=await readFile(destination).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
    const pdfChanged=!oldBuffer||hash(oldBuffer)!==digest;
    const recordChanged=JSON.stringify(existing)!==JSON.stringify(note);
    if(!pdfChanged&&!recordChanged)return {status:'unchanged',id:note.id,file:name};
    if(pdfChanged){await mkdir(path.dirname(destination),{recursive:true});await writeFile(destination+'.importing',buffer);await rename(destination+'.importing',destination);}
    if(existing)records[records.indexOf(existing)]=note;else records.push(note);
    records.sort((a,b)=>String(a.sourceKind||'ta').localeCompare(b.sourceKind||'ta')||(a.order??a.number??a.week??a.session??999)-(b.order??b.number??b.week??b.session??999)||a.id.localeCompare(b.id));
    await writeFile(config+'.importing',JSON.stringify(data,null,2)+'\n');await rename(config+'.importing',config);
    return {status:existing?'updated':'added',id:note.id,file:name};
  });
}
export async function importInbox(root,directory=path.join(root,'inbox/ta-notes'),{cache,onError,kind='ta'}={}) {
  await mkdir(directory,{recursive:true});
  const results=[];
  for(const item of (await readdir(directory,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
    if(!item.isFile()||path.extname(item.name).toLowerCase()!=='.pdf')continue;
    const file=path.join(directory,item.name),info=await stat(file),meta=await exists(file.slice(0,-path.extname(file).length)+'.json');
    const fingerprint=`${info.size}:${info.mtimeMs}:${meta?.size||0}:${meta?.mtimeMs||0}`;
    if(cache?.get(file)===fingerprint)continue;
    try {const result=await importPDF(root,file,{kind});results.push(result);cache?.set(file,fingerprint);}
    catch(error){if(onError)onError(file,error);else throw new Error(`${item.name}: ${error.message}`);}
  }
  return results;
}
export async function importAllInboxes(root,{caches=new Map(),onError}={}) {
  const results=[];
  for(const [kind,spec] of Object.entries(materialKinds)) {
    if(!caches.has(kind))caches.set(kind,new Map());
    const entries=await importInbox(root,path.join(root,'inbox',spec.folder),{kind,cache:caches.get(kind),onError});
    results.push(...entries.map(entry=>({...entry,kind})));
  }
  return results;
}
