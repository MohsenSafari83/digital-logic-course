import path from 'node:path';
import { strings, localize, locales } from './i18n.mjs';
import { icon, navigationSymbols } from './icons.mjs';
import { homeStrings } from './home-i18n.mjs';
export const pageTypes = ['home','schedule','lectures','assignments','projects','materials'];
export const pages = locales.flatMap(locale => pageTypes.map(key => ({locale,key,slug:key==='home'?'':key,dir:locale==='fa'?'rtl':'ltr'})));
export const escape = (value='') => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const pageDirectory = page => [page.locale==='fa'?'fa':'',page.slug].filter(Boolean).join('/');
export function relative(page,target='') {
  const hashIndex=target.indexOf('#'),hash=hashIndex<0?'':target.slice(hashIndex),file=hashIndex<0?target:target.slice(0,hashIndex);
  const directory=!file || file.endsWith('/');
  let result=path.posix.relative(pageDirectory(page)||'.',file||'.');
  if (!result) result='.';
  if (directory && !result.endsWith('/')) result+='/';
  return result+hash;
}
const route=(page,key,locale=page.locale)=>relative(page,[locale==='fa'?'fa/':'',key==='home'?'':key+'/'].join(''));
const count=(number,locale)=>Number(number).toLocaleString(locale==='fa'?'fa-IR':'en-US');
const fileIcon='<svg class="file-icon" viewBox="0 0 16 19" fill="none" aria-hidden="true"><path d="M9.5 1H2v17h12V5.5L9.5 1Z" stroke="currentColor"/><path d="M9 1v5h5M5 10h6M5 13h6" stroke="currentColor"/></svg>';
const empty=text=>`<div class="empty-state"><p>${escape(text)}</p></div>`;
function files(page,record) {
  const t=strings[page.locale];
  return `<div class="file-links">${(record.files||[]).map(file=>{
    if(file.type!=='pdf'||!file.path.toLowerCase().endsWith('.pdf')) throw new Error('Only PDF downloads may be published');
    return `<a class="file-link primary" href="${escape(relative(page,file.path))}" target="_blank" rel="noopener">${fileIcon}<span>${t.pdf}</span><span class="file-meta" dir="ltr">${escape(file.size||'')}</span></a>`;
  }).join('')}<span class="document-language">${t.documentLanguage}: ${escape(t.languages[record.documentLanguage]||t.languages.unspecified)}</span></div>`;
}
const sectionHeader=(title,link='')=>`<div class="section-header"><h2>${escape(title)}</h2>${link}</div>`;
function noteEntry(page,original) {
  const t=strings[page.locale],note=localize(original,page.locale),pdf=note.files?.find(file=>file.type==='pdf');
  const searchText=[note.title,note.description,note.week,note.session,...(note.tags||[])].filter(Boolean).join(' ');
  const preview=note.thumbnail?`<img src="${escape(relative(page,note.thumbnail))}" alt="" width="440" height="300" loading="lazy" decoding="async">`:icon('library_books');
  const metadata=[note.sourceKind==='instructor'?t.instructorSlides:t.taNotes,note.week?`${t.week} ${count(note.week,page.locale)}`:'',note.session?`${t.session} ${count(note.session,page.locale)}`:''].filter(Boolean);
  return `<article class="entry lecture-entry" id="${escape(note.id)}" data-entry data-topic="${escape(note.sourceKind||'ta')}" data-search-text="${escape(searchText)}"><div class="entry-head">${pdf?`<a class="lecture-preview${note.thumbnail?'':' preview-placeholder'}" href="${escape(relative(page,pdf.path))}" target="_blank" rel="noopener" aria-label="${escape(t.pdf+': '+note.title)}">${preview}</a>`:''}<div class="entry-body"><div class="entry-meta">${metadata.map(item=>`<span>${escape(item)}</span>`).join('')}</div><h3>${escape(note.title)}</h3>${note.description?`<p class="lecture-summary"><span class="summary-label">${t.summaryLabel}:</span> ${escape(note.description)}</p>`:''}${note.tags?.length?`<p class="lecture-topics"><span>${t.topicLabel}:</span> ${note.tags.map(tag=>escape(tag)).join(' · ')}</p>`:''}${files(page,note)}</div></div></article>`;
}
function home(page,data) {
  const common=strings[page.locale],t=homeStrings[page.locale],site=localize(data.site,page.locale);
  const instructor=site.instructorProfile?`<a href="${escape(site.instructorProfile)}" target="_blank" rel="noopener">${escape(site.instructor)}</a>`:escape(site.instructor);
  const facts=[[common.instructor,instructor],[common.ta,escape(site.teachingAssistant)],[common.semester,escape(site.semester)],[t.university,escape(site.university)],[t.faculty,escape(site.faculty)]];
  if(site.instructorEmail)facts.push(['Email',`<a dir="ltr" href="mailto:${escape(site.instructorEmail)}">${escape(site.instructorEmail)}</a>`]);
  if(site.instructorOfficeHours)facts.push([common.officeHours,escape(site.instructorOfficeHours)]);
  return `<div class="course-home"><section class="course-intro"><div class="eyebrow">${t.eyebrow} · ${escape(site.semester)}</div><h1>${escape(site.title)}</h1><p class="course-lead">${t.intro}</p></section><div class="course-main-grid"><section class="course-overview"><h2>${t.about}</h2><p>${t.aboutText}</p><h2 class="outcomes-title">${t.outcomes}</h2><ul class="learning-outcomes">${t.outcomeList.map(item=>`<li>${escape(item)}</li>`).join('')}</ul></section><aside class="course-information"><h2>${icon('school')}${t.information}</h2><dl>${facts.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${value}</dd></div>`).join('')}</dl></aside></div><section class="course-topics-section"><div class="section-header"><h2>${t.topics}</h2></div><div class="course-topic-grid">${t.topicAreas.map(topic=>`<article class="course-topic">${icon(topic.icon)}<h3>${escape(topic.title)}</h3><p>${escape(topic.text)}</p></article>`).join('')}</div></section><section class="course-organization"><h2>${t.organization}</h2><p>${t.organizationText}</p><div class="course-resource-links"><a href="${route(page,'lectures')}">${icon('library_books')}<span>${t.lectureLink}</span></a><a href="${route(page,'assignments')}">${icon('assignment')}<span>${t.assignmentLink}</span></a><a href="${route(page,'projects')}">${icon('developer_board')}<span>${t.projectLink}</span></a></div></section></div>`;
}
function lectures(page,data) {
  const t=strings[page.locale],groups=[['instructor',t.instructorSlides,t.instructorPending],['ta',t.taNotes,t.taPending]];
  return `${data.lectures.length?`<div class="toolbar"><div class="search-field"><label for="lecture-search">${t.search}</label><input id="lecture-search" data-search type="search" placeholder="${t.searchPlaceholder}" autocomplete="off"></div><div class="topic-field"><label for="lecture-topic">${t.category}</label><select id="lecture-topic" data-topic><option value="">${t.allTypes}</option><option value="instructor">${t.instructorType}</option><option value="ta">${t.taType}</option></select></div><span class="result-count" data-result-count data-count-label="${t.count}" data-count-singular="${t.countSingular||t.count}" role="status" aria-live="polite">${count(data.lectures.length,page.locale)} ${t.count}</span></div>`:''}${groups.map(([kind,title,placeholder])=>{const notes=data.lectures.filter(note=>(note.sourceKind||'ta')===kind);return `<section class="note-group" data-note-group>${sectionHeader(title)}${notes.length?notes.map(note=>noteEntry(page,note)).join(''):empty(placeholder)}</section>`;}).join('')}<div class="empty-state" data-no-results hidden><p>${t.noResults}</p><button type="button" data-clear-search>${t.clear}</button></div>`;
}
function assignments(page,data) {
  const t=strings[page.locale];
  if(!data.assignments.length) return empty(t.assignmentsPending);
  return data.assignments.map(record=>{const item=localize(record,page.locale);return `<article class="assignment-block" id="${escape(item.id)}"><h2>${escape(item.title)}</h2><p>${escape(item.description)}</p>${files(page,item)}</article>`;}).join('');
}
function projects(page,data) {
  const t=strings[page.locale];
  if(!data.projects.length) return empty(t.projectsPending);
  return data.projects.map(record=>{const item=localize(record,page.locale);return `<article class="project-paper" id="${escape(item.id)}"><h2>${escape(item.title)}</h2><p>${escape(item.summary||item.description)}</p>${files(page,item)}</article>`;}).join('');
}
function schedule(page,data) {
  const t=strings[page.locale];
  return `<div class="info-note"><p>${t.scheduleNote}</p></div>${data.lectures.length?`<div class="table-scroll"><table><caption class="sr-only">${t.schedule}</caption><thead><tr><th scope="col">${t.week} / ${t.session}</th><th scope="col">${t.topic}</th><th scope="col">${t.kind}</th><th scope="col">${t.handout}</th></tr></thead><tbody>${data.lectures.map(record=>{const n=localize(record,page.locale);return `<tr><td>${n.week?t.week+' '+count(n.week,page.locale):'—'}${n.session?`<p>${t.session} ${count(n.session,page.locale)}</p>`:''}</td><td>${escape(n.title)}</td><td>${n.sourceKind==='instructor'?t.instructorType:t.taType}</td><td><a href="${route(page,'lectures')}#${escape(n.id)}">${t.files}</a></td></tr>`;}).join('')}</tbody></table></div>`:empty(t.emptySchedule)}`;
}
function materials(page,data) {
  const t=strings[page.locale];
  return `<section class="resource-section">${sectionHeader(t.downloadArchive)}<p>${t.downloadText}</p>${data.lectures.length?`<div class="table-scroll"><table class="download-table"><thead><tr><th scope="col">${t.title}</th><th scope="col">${t.download}</th></tr></thead><tbody>${data.lectures.map(record=>{const note=localize(record,page.locale);return `<tr><td>${escape(note.title)}</td><td>${files(page,note)}</td></tr>`;}).join('')}</tbody></table></div>`:empty(t.taPending)}</section><section class="resource-section">${sectionHeader(t.tools)}${data.externalResources.map(record=>{const r=localize(record,page.locale);return `<article class="external-resource"><h3><a href="${escape(r.url)}" target="_blank" rel="noopener">${escape(r.title)}</a></h3><p>${escape(r.description)}</p></article>`;}).join('')}</section>`;
}
export function renderPage(page,data) {
  const t=strings[page.locale],site=localize(data.site,page.locale),other=page.locale==='en'?'fa':'en',description=t[page.key+'Description']||site.description;
  const body=({home,lectures,assignments,projects,schedule,materials})[page.key](page,data);
  return `<!doctype html><html lang="${page.locale}" dir="${page.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#242737"><meta name="description" content="${escape(description)}"><title>${escape(page.key==='home'?site.title:t[page.key]+' | '+site.title)}</title><link rel="alternate" hreflang="${other}" href="${route(page,page.key,other)}"><link rel="icon" href="${relative(page,'assets/favicon.svg')}" type="image/svg+xml"><link rel="preload" href="${relative(page,'assets/fonts/Vazirmatn.ttf')}" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="${relative(page,'assets/styles.css')}"><script src="${relative(page,'assets/client.js')}" defer></script></head><body><a class="skip-link" href="#main">${t.skip}</a><header class="masthead"><div class="wrap masthead-inner"><a class="brand" href="${route(page,'home')}" aria-label="${t.mainLabel}"><img class="brand-mark" src="${relative(page,'assets/sbu-logo.png')}" width="66" height="79" alt="${t.logo}"><span><span class="brand-kicker">${escape(site.university)} · ${escape(site.faculty)}</span><span class="brand-title">${escape(site.title)}</span><span class="brand-english" dir="ltr">${page.locale==='fa'?escape(data.site.englishTitle):'Course & TA Resources'}</span></span></a><div class="term"><strong>${escape(site.semester)}</strong>${page.locale==='fa'?`<span dir="ltr">${escape(data.site.englishSemester)}</span>`:''}</div></div></header><nav class="nav-bar" aria-label="${t.navigation}"><div class="wrap nav-inner"><button class="menu-toggle" type="button" data-menu-toggle aria-controls="main-navigation" aria-expanded="false">${icon('menu')}<span>${t.menu}</span></button><ul class="nav-links" id="main-navigation" data-navigation>${pageTypes.map(key=>`<li><a href="${route(page,key)}"${page.key===key?' aria-current="page"':''}>${icon(navigationSymbols[key])}<span>${t[key]}</span></a></li>`).join('')}</ul><a class="language-switch" href="${route(page,page.key,other)}" lang="${other}" hreflang="${other}" aria-label="${t.switchLabel}" data-language-switch>${icon('translate')}<span>${t.switchText}</span></a></div></nav><main class="wrap page" id="main">${page.key==='home'?'':`<div class="breadcrumbs"><a href="${route(page,'home')}">${t.home}</a><span aria-hidden="true">/</span><span>${t[page.key]}</span></div><div class="page-heading"><h1>${t[page.key]}</h1><p>${escape(description)}</p></div>`}${body}</main><footer class="footer"><div class="wrap footer-inner"><div><div class="footer-title">${escape(site.title)}</div><p>${escape(site.university)} · ${escape(site.semester)}</p></div><div class="footer-english">Digital Logic Circuits<small>${escape(data.site.englishSemester)} · ${t.footer}</small></div></div></footer></body></html>`;
}
export function render404(locale='en') {
  const t=strings[locale];
  return `<!doctype html><html lang="${locale}" dir="${locale==='fa'?'rtl':'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.notFound}</title><body style="font:18px/2 system-ui,sans-serif;max-width:640px;margin:80px auto;padding:24px"><h1>${t.notFound}</h1><p>${t.notFoundText}</p><button onclick="history.back()" style="font:inherit;padding:8px 20px;cursor:pointer">${t.back}</button></body></html>`;
}
