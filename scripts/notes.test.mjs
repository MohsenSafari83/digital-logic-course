import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp,mkdir,writeFile,readFile,rm,stat,cp } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import os from 'node:os';
import path from 'node:path';
import { importPDF,importInbox } from './notes.mjs';
const pdf=Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n');
async function project(t){const root=await mkdtemp(path.join(os.tmpdir(),'course-notes-'));await mkdir(path.join(root,'content'));await writeFile(path.join(root,'content/course.json'),JSON.stringify({lectures:[]}));t.after(async()=>{const actual=path.resolve(root),parent=path.resolve(os.tmpdir());assert.equal(path.dirname(actual),parent);assert.ok(path.basename(actual).startsWith('course-notes-'));await rm(actual,{recursive:true,force:true});});return root;}
test('import, duplicate detection, metadata update and PDF replacement preserve one stable entry',async t=>{
  const root=await project(t),input=path.join(root,'Session_5_Week10.pdf');await writeFile(input,pdf);
  const first=await importPDF(root,input);assert.equal(first.status,'added');
  let data=JSON.parse(await readFile(path.join(root,'content/course.json')));assert.equal(data.lectures[0].week,10);assert.equal(data.lectures[0].session,5);
  assert.equal((await importPDF(root,input)).status,'unchanged');
  const duplicate=path.join(root,'renamed.pdf');await writeFile(duplicate,pdf);assert.equal((await importPDF(root,duplicate)).status,'duplicate');
  await writeFile(input.replace('.pdf','.json'),JSON.stringify({title:{en:'Selection circuits',fa:'مدارهای انتخاب'},language:'fa'}));assert.equal((await importPDF(root,input)).status,'updated');
  await writeFile(input,Buffer.from('%PDF-1.4\nchanged content\n%%EOF\n'));assert.equal((await importPDF(root,input)).status,'updated');
  data=JSON.parse(await readFile(path.join(root,'content/course.json')));assert.equal(data.lectures.length,1);assert.equal(data.lectures[0].id,first.id);assert.equal(data.lectures[0].translations.en.title,'Selection circuits');
  const published=path.join(root,'public',data.lectures[0].files[0].path);assert.deepEqual(await readFile(published),await readFile(input));assert.ok(await stat(input));
});
test('source archives and incomplete PDFs never become public',async t=>{
  const root=await project(t),inbox=path.join(root,'inbox');await mkdir(inbox);
  const tex=path.join(inbox,'private.tex');await writeFile(tex,'private');await writeFile(path.join(inbox,'private.zip'),'private');
  assert.deepEqual(await importInbox(root,inbox),[]);await assert.rejects(importPDF(root,tex),/Only PDF/);
  const partial=path.join(inbox,'partial.pdf');await writeFile(partial,'%PDF-1.4 incomplete');await assert.rejects(importPDF(root,partial),/complete PDF/);
  assert.equal(JSON.parse(await readFile(path.join(root,'content/course.json'))).lectures.length,0);
});
test('material kinds stay separate and assignments are numbered without fabricated deadlines',async t=>{
  const root=await project(t),input=path.join(root,'HW2.pdf');await writeFile(input,pdf);
  const ta=await importPDF(root,input);
  const instructor=await importPDF(root,input,{kind:'instructor'});
  const assignment=await importPDF(root,input,{kind:'assignment'});
  assert.notEqual(ta.id,instructor.id);assert.notEqual(ta.id,assignment.id);
  const data=JSON.parse(await readFile(path.join(root,'content/course.json')));
  assert.equal(data.lectures.length,2);assert.equal(data.assignments.length,1);
  assert.equal(data.lectures[1].sourceKind,'ta');
  assert.equal(data.assignments[0].number,2);
  assert.equal(data.assignments[0].translations.en.title,'Assignment 2');
  assert.equal(data.assignments[0].deadline,undefined);
  assert.match(data.assignments[0].files[0].path,/static_files\/assignments\//);
  assert.equal((await importPDF(root,input,{kind:'assignment'})).status,'unchanged');
  await assert.rejects(importPDF(root,input,{kind:'unknown'}),/Unknown material kind/);
});
test('projects infer numbers and guide titles, keep stable URLs and update bilingual metadata',async t=>{
  const root=await project(t),input=path.join(root,'MP1.pdf');await writeFile(input,pdf);
  const first=await importPDF(root,input,{kind:'project'});
  let data=JSON.parse(await readFile(path.join(root,'content/course.json')));
  assert.equal(data.projects.length,1);assert.equal(data.lectures.length,0);
  assert.equal(data.projects[0].number,1);assert.equal(data.projects[0].translations.en.title,'Mini-project 1');
  const url=data.projects[0].files[0].path;assert.match(url,/static_files\/projects\//);
  const renamed=path.join(root,'renamed.pdf');await writeFile(renamed,pdf);
  assert.equal((await importPDF(root,renamed,{kind:'project'})).status,'duplicate');
  await writeFile(input.replace('.pdf','.json'),JSON.stringify({title:{en:'Data Selector',fa:'انتخاب‌گر داده'},description:{en:'Implementation instructions.',fa:'راهنمای پیاده‌سازی.'},language:'fa'}));
  await writeFile(input,Buffer.from('%PDF-1.4\nupdated project\n%%EOF\n'));
  assert.equal((await importPDF(root,input,{kind:'project'})).status,'updated');
  const guide=path.join(root,'MiniProjects_Guide.pdf');await writeFile(guide,Buffer.from('%PDF-1.4\nshared guide\n%%EOF\n'));
  await importPDF(root,guide,{kind:'project'});
  const second=path.join(root,'MiniProject2.pdf');await writeFile(second,Buffer.from('%PDF-1.4\nsecond project\n%%EOF\n'));
  await importPDF(root,second,{kind:'project'});
  data=JSON.parse(await readFile(path.join(root,'content/course.json')));
  assert.equal(data.projects.length,3);assert.equal(data.projects[0].id,first.id);assert.equal(data.projects[0].files[0].path,url);
  assert.equal(data.projects[0].translations.en.title,'Data Selector');assert.equal(data.projects[0].description,'راهنمای پیاده‌سازی.');
  assert.equal(data.projects[1].number,2);
  assert.equal(data.projects[2].translations.en.title,'Mini-project Guide');assert.equal(data.projects[2].title,'راهنمای مینی‌پروژه‌ها');
  assert.ok(await stat(input));
});
test('watch mode rebuilds both languages and keeps all four inboxes in their own sections',async t=>{
  const root=await project(t),source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  await cp(source,root,{recursive:true,filter:file=>!path.relative(source,file).split(path.sep).some(part=>['.git','docs','inbox','node_modules'].includes(part))});
  const inbox=path.join(root,'inbox/ta-notes');await mkdir(inbox,{recursive:true});
  const child=spawn(process.execPath,['scripts/import-materials.mjs','--watch'],{cwd:root,stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',chunk=>{output+=chunk;});child.stderr.on('data',chunk=>{output+=chunk;});
  try {
    const readyBy=Date.now()+10000;while(!output.includes('Built 12 bilingual course pages')&&Date.now()<readyBy)await delay(50);
    assert.match(output,/Built 12 bilingual course pages/);
    await writeFile(path.join(inbox,'watch-note.json'),JSON.stringify({title:{en:'Watcher integration note',fa:'یادداشت آزمون خودکار'},language:'fa'}));
    await writeFile(path.join(inbox,'watch-note.pdf'),pdf);
    for(const folder of ['instructor-slides','assignments','projects']) {
      const directory=path.join(root,'inbox',folder);await mkdir(directory,{recursive:true});
      const basename=folder==='projects'?'MP1':'HW2';
      await writeFile(path.join(directory,basename+'.json'),JSON.stringify({title:{en:`Watcher ${folder}`,fa:`آزمون ${folder}`},description:{en:`Instructions for ${folder}`,fa:`راهنمای ${folder}`},language:'fa'}));
      await writeFile(path.join(directory,basename+'.pdf'),pdf);
    }
    const deadline=Date.now()+12000;let english='',persian='',englishAssignments='',persianAssignments='',englishProjects='',persianProjects='';
    while(Date.now()<deadline){
      english=await readFile(path.join(root,'docs/lectures/index.html'),'utf8').catch(()=> '');
      persian=await readFile(path.join(root,'docs/fa/lectures/index.html'),'utf8').catch(()=> '');
      englishAssignments=await readFile(path.join(root,'docs/assignments/index.html'),'utf8').catch(()=> '');
      persianAssignments=await readFile(path.join(root,'docs/fa/assignments/index.html'),'utf8').catch(()=> '');
      englishProjects=await readFile(path.join(root,'docs/projects/index.html'),'utf8').catch(()=> '');
      persianProjects=await readFile(path.join(root,'docs/fa/projects/index.html'),'utf8').catch(()=> '');
      if(english.includes('Watcher integration note')&&persian.includes('یادداشت آزمون خودکار')&&english.includes('Watcher instructor-slides')&&persian.includes('آزمون instructor-slides')&&englishAssignments.includes('Watcher assignments')&&persianAssignments.includes('آزمون assignments')&&englishProjects.includes('Watcher projects')&&persianProjects.includes('آزمون projects'))break;
      await delay(100);
    }
    assert.ok(english.includes('Watcher integration note'),output);assert.ok(persian.includes('یادداشت آزمون خودکار'),output);
    assert.ok(english.includes('Watcher instructor-slides'),output);assert.ok(persian.includes('آزمون instructor-slides'),output);
    assert.ok(englishAssignments.includes('Watcher assignments'),output);assert.ok(persianAssignments.includes('آزمون assignments'),output);
    assert.ok(englishProjects.includes('Watcher projects'),output);assert.ok(persianProjects.includes('آزمون projects'),output);
    assert.ok(englishProjects.includes('Instructions for projects'));assert.ok(persianProjects.includes('راهنمای projects'));
    assert.ok(!english.includes('Watcher projects'));assert.ok(!englishAssignments.includes('Watcher projects'));
    assert.ok(!englishProjects.includes('Watcher assignments'));assert.ok(!englishProjects.includes('Watcher instructor-slides'));
    assert.ok(!english.includes('Watcher assignments'));assert.ok(!englishAssignments.includes('Watcher instructor-slides'));
  }finally{if(child.exitCode===null&&child.signalCode===null){const closed=once(child,'close');child.kill('SIGTERM');await closed;}}
});
