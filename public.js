'use strict';
const $=id=>document.getElementById(id);
const status=(s)=>{$('status').textContent=s};
const cfg=window.PORTAL_CONFIG;
const configured=cfg?.url==='https://ewsgflotceojahieireb.supabase.co' && /^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg?.key);
function el(tag,cls,label){const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a}
function cleanLink(c){try {const u=new URL(c.external_url);if(u.protocol!=='https:'||u.username||u.password)return null;if(c.action==='rubika'&&(u.origin!=='https://rubika.ir'||!/^\/joinc\/[A-Za-z0-9]+$/.test(u.pathname)||u.search||u.hash))return null;return u.href}catch{return null}}
async function result(p){const r=await p;if(r.error)throw r.error;return r.data}
let db,terms=[],courses=[],materials=[];
const jobs=new Map();
const bucket='/storage/v1/object/ks-handouts/';

// Keep the SDK's URL and authorization headers. Only PDF requests need progress.
function portalFetch(input,options){
 const url=new URL(input.url||input,location.href);
 const job=url.pathname.startsWith(bucket) && jobs.get(decodeURIComponent(url.pathname.slice(bucket.length)));
 if(!job || url.origin!==cfg.url) return fetch(input,options);
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();
  xhr.open('GET',url.href);
  new Headers(options.headers).forEach((value,key)=>xhr.setRequestHeader(key,value));
  xhr.responseType='blob';
  xhr.onprogress=e=>{
   const percent=e.lengthComputable && e.total>0 && e.loaded<=e.total
    ? Math.floor(e.loaded*100/e.total) : null;
   if(job.percent!==percent){job.percent=percent;paint(job)}
  };
  xhr.onerror=xhr.onabort=xhr.ontimeout=()=>reject(new Error('Download failed'));
  xhr.onload=()=>{
   if(xhr.status!==200){reject(new Error('HTTP '+xhr.status));return}
   resolve(new Response(xhr.response));
  };
  xhr.send();
 });
}
function paint(job){
 for(const b of job.buttons){
  if(!b.isConnected){job.buttons.delete(b);continue}
  b.disabled=job.busy;
  b.setAttribute('aria-busy',String(job.busy));
  b.nextElementSibling.textContent=job.message+(job.percent==null?'':' '+job.percent+'٪');
 }
}
function bindDownload(b,f){
 const note=el('span','pdf-note');
 note.setAttribute('role','status');
 b.after(note);
 const prior=jobs.get(f.path);
 if(prior){prior.buttons.add(b);queueMicrotask(()=>paint(prior))}
 b.onclick=async ()=>{
  if(jobs.get(f.path)?.busy)return;
  const job={busy:true,message:'در حال آماده‌سازی دانلود...',buttons:new Set([b])};
  jobs.set(f.path,job);
  paint(job);
  try{
   await download(f);
   job.message='دانلود آغاز شد';
  }catch{
   job.message='دانلود ناموفق بود، دوباره تلاش کنید';
  }finally{
   job.busy=false;
   job.percent=null;
   paint(job);
   setTimeout(()=>{
    if(jobs.get(f.path)!==job)return;
    jobs.delete(f.path);
    job.message='';
    paint(job);
   },3000);
  }
 };
}
async function download(f){
  const blob=await result(db.storage.from('ks-handouts').download(f.path));
  if(await blob.slice(0,5).text()!=='%PDF-')throw new Error('Invalid PDF');
  const url=URL.createObjectURL(blob);
  const a=el('a');a.href=url;a.download=f.title.replace(/[\\/:*?"<>|]/g,'-').replace(/\.pdf$/i,'')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function videoURL(raw){
 try{
 const u=new URL(raw);
 if(u.origin==='https://github.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/k1shahdadi\/k1shahdadi\.github\.io\/releases\/download\/[^/]+\/[^/]+$/i.test(u.pathname))return u.href;
 }catch{}
 return null;
}
function videoData(row){
 if(row.action!=='external')return null;
 const [raw,hash]=String(row.external_url).split('#');
 const params=new URLSearchParams(hash),course=params.get('ks-video');
 if(!course)return null;
 return {course,url:videoURL(raw),size:params.get('mb')};
}
const sizeCache=new Map();
const directJobs=new Map();
const formatSize=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1});
function fileSize(bytes){
 const n=Number(bytes);
 if(!(n>0&&Number.isFinite(n)))return '';
 const unit=n>=1048576?[1048576,'مگابایت']:n>=1024?[1024,'کیلوبایت']:[1,'بایت'];
 return formatSize.format(n/unit[0])+' '+unit[1];
}
function loadPDFSize(f,label){
 if(!sizeCache.has(f.path)){
  sizeCache.set(f.path,result(db.storage.from('ks-handouts').info(f.path))
   .then(data=>fileSize(data?.size??data?.metadata?.size)).catch(()=>''));
 }
 sizeCache.get(f.path).then(size=>{if(size){label.textContent=size;label.hidden=false}});
}
function resource(title,icon,control,size=''){
 const row=el('div','course-resource');
 const mark=el('span','resource-icon');mark.append(svgIcon(icon));
 const copy=el('div','resource-copy');
 const volume=el('span','resource-size',size);volume.hidden=!size;
 copy.append(el('strong','',title),volume);
 const actions=el('div','resource-actions');actions.append(control);
 row.append(mark,copy,actions);
 return {row,volume};
}
function resourceAction(tag,label,title,icon){
 const control=el(tag,'download resource-action',label);
 if(tag==='button')control.type='button';
 control.setAttribute('aria-label',label+' '+title);
 control.append(svgIcon(icon));
 return control;
}
function directDownload(a){
 const note=el('span','pdf-note');note.setAttribute('role','status');a.after(note);
 a.addEventListener('click',event=>{
  if(directJobs.has(a.href)){event.preventDefault();return}
  if(event.defaultPrevented)return;
  a.setAttribute('aria-disabled','true');
  note.textContent='درخواست دانلود به مرورگر فرستاده شد';
  directJobs.set(a.href,setTimeout(()=>{
   directJobs.delete(a.href);a.removeAttribute('aria-disabled');note.textContent='';
  },3000));
 });
}
function courseCard(c,iconFor,files,videos,index){
 const box=el('div','course-card');
 const head=el('h3','course-heading');
 const toggle=el('button','tile course-toggle');toggle.type='button';
 const mark=el('span','mark');mark.append(svgIcon(iconFor(c.title)));
 const arrow=el('span','action course-chevron');arrow.setAttribute('aria-hidden','true');
 toggle.append(mark,el('strong','',c.title),arrow);
 const panel=el('div','course-panel');panel.id='course-panel-'+index;panel.inert=true;
 const clip=el('div','course-clip'), list=el('div','course-resources');
 clip.append(list);panel.append(clip);head.append(toggle);box.append(head,panel);
 toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
 const pdfs=[];
 for(const f of files){
  const button=resourceAction('button','دانلود',f.title,'download');
  const {row,volume}=resource(f.title,'bookOpen',button);
  list.append(row);bindDownload(button,f);pdfs.push([f,volume]);
 }
 for(const v of videos){
  const link=resourceAction('a','دانلود ویدیو',v.title,'download');link.href=v.url;link.rel='noreferrer';
  const mb=Number(v.size);
  const size=mb>0&&Number.isFinite(mb)?formatSize.format(mb)+' مگابایت':'';
  list.append(resource(v.title,'monitor',link,size).row);directDownload(link);
 }
 const href=c.action==='pdf'?null:cleanLink(c);
 if(href){
  const rubika=c.action==='rubika';
  const link=resourceAction('a',rubika?'ورود به روبیکا':'باز کردن لینک',c.title,'externalLink');
  link.href=href;link.rel='noopener noreferrer';
  list.append(resource(rubika?'کانال روبیکا':'لینک این درس',rubika?'messages':'globe',link).row);
 }
 if(!list.childElementCount)list.append(el('p','course-empty','هنوز فایلی برای این درس منتشر نشده است.'));
 toggle.addEventListener('click',()=>{
  const open=panel.inert;
  toggle.setAttribute('aria-expanded',String(open));panel.inert=!open;
  box.classList.toggle('is-open',open);
  if(open)for(const [f,label] of pdfs.splice(0))loadPDFSize(f,label);
 });
 return box;
}
function appendTo(map,key,value){
 if(!map.has(key))map.set(key,[]);
 map.get(key).push(value);
}
function render(){
 const term=$('terms').value, current=[], videos=new Map(), files=new Map();
 for(const c of courses){
  if(c.term_id!==term)continue;
  const video=videoData(c);
  if(!video)current.push(c);
  else if(video.url)appendTo(videos,video.course,{...video,title:c.title});
 }
 for(const f of materials)appendTo(files,f.course_id,f);
 const iconFor=courseIconPicker();
 $('list').replaceChildren(...current.map((c,i)=>courseCard(c,iconFor,files.get(c.id)??[],videos.get(String(c.id))??[],i)));
 status(current.length?'':'برای این ترم هنوز درسی منتشر نشده است.');
}
async function init(){
 if(!configured){status('اتصال جزوات هنوز راه‌اندازی نشده است.');$('terms').disabled=true;return}
 db=supabase.createClient(cfg.url,cfg.key,{global:{fetch:portalFetch},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 status('در حال دریافت دروس…');
 [terms,courses,materials]=await Promise.all([
 result(db.from('ks_terms').select('id,title,archived').order('archived').order('created_at',{ascending:false})),
 result(db.from('ks_courses').select('id,term_id,title,action,external_url').order('sort_order').order('title')),
 result(db.from('ks_materials').select('id,course_id,title,path').order('created_at',{ascending:false}))]);
 $('terms').replaceChildren(...terms.map(t=>new Option(t.title+(t.archived?' (آرشیو)':''),t.id)));
 $('terms').disabled=!terms.length;$('terms').onchange=render;render()
}
init().catch(()=>status('ارتباط با فهرست دروس برقرار نشد. لطفاً دوباره تلاش کنید.'));
