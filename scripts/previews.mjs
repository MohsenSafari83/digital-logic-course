import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const digest=buffer=>createHash('sha256').update(buffer).digest('hex');
async function optionalRead(file) {try{return await readFile(file);}catch(error){if(error.code==='ENOENT')return null;throw error;}}

// Rendering is optional. Existing matching thumbnails work on Node-only hosts.
// Poppler is only needed to generate a new preview or refresh a changed PDF.
export async function refreshPreviews(root,data) {
  const manifestFile=path.join(root,'content/lecture-previews.json');
  const old=JSON.parse((await optionalRead(manifestFile))?.toString()||'{}'),next={};
  const directory=path.join(root,'public/assets/lecture-previews');
  await mkdir(directory,{recursive:true});
  let unavailable=false,generated=0;
  for(const note of data.lectures) {
    if(!/^[a-zA-Z0-9_-]+$/.test(note.id))throw new Error('Invalid lecture preview id.');
    const pdf=note.files?.find(file=>file.type==='pdf');if(!pdf)continue;
    const source=path.resolve(root,'public',pdf.path),sourceHash=digest(await readFile(source));
    const page=note.previewPage||1,relative=`assets/lecture-previews/${note.id}.jpg`,destination=path.join(root,'public',relative);
    let image=await optionalRead(destination);
    if(old[note.id]?.sourceHash===sourceHash&&old[note.id]?.page===page&&image&&old[note.id]?.imageHash===digest(image)) {
      next[note.id]=old[note.id];note.thumbnail=relative;continue;
    }
    if(unavailable)continue;
    const result=spawnSync(process.env.PDFTOPPM||'pdftoppm',['-f',String(page),'-l',String(page),'-singlefile','-scale-to','440','-jpeg','-jpegopt','quality=82',source,destination.slice(0,-4)],{encoding:'utf8',windowsHide:true,timeout:20000,maxBuffer:2*1024*1024});
    if(result.error?.code==='ENOENT') {
      unavailable=true;
      console.warn('Poppler pdftoppm is unavailable; new PDF previews use a document icon. Existing matching previews are retained.');
      continue;
    }
    if(result.error||result.status!==0) {
      console.warn(`Preview skipped for ${pdf.path}; the PDF download remains available.`);
      continue;
    }
    image=await optionalRead(destination);
    if(!image||image[0]!==0xff||image[1]!==0xd8)continue;
    next[note.id]={sourceHash,page,path:relative,imageHash:digest(image)};
    note.thumbnail=relative;generated++;
  }
  await writeFile(manifestFile,JSON.stringify(next,null,2)+'\n');
  if(generated)console.log(`Generated ${generated} lecture preview images.`);
}
