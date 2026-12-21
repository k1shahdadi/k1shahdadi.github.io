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
function videoTile(c,iconFor){
 const node=tile(c,iconFor);
 const videos=courses.filter(x=>x.term_id===c.term_id&&videoData(x)?.course===String(c.id));
 if(!videos.length)return node;
 const box=el('div');box.append(node);
 for(const x of videos){
 const {url,size}=videoData(x);
 if(!url)continue;
 const a=el('a','download','دانلود ویدیو · '+x.title+(Number(size)>0?' · '+Number(size)+' مگابایت':''));
 a.style.cssText='display:block;margin:6px 0;overflow-wrap:anywhere';a.href=url;a.rel='noreferrer';box.append(a);
 }
 return box;
}
function tile(c,iconFor){
 const files=materials.filter(f=>f.course_id===c.id);
 const href=c.action==='pdf'?null:cleanLink(c);
 const node=el(href?'a':c.action==='pdf'&&files.length?'button':'div','tile'+(!href&&!files.length?' missing':''));
 if(href){node.href=href;node.rel='noopener noreferrer'}
 if(node.tagName==='BUTTON')node.type='button';
 const mark=el('span','mark');mark.setAttribute('aria-hidden','true');mark.append(svgIcon(iconFor(c.title)));
 const action=el('span','action'+(href?' external':files.length?'':' disabled'));action.append(svgIcon(href?'externalLink':'download'));
 action.setAttribute('aria-label',href?(c.action==='rubika'?'کانال روبیکا':'لینک خارجی'):files.length?'دانلود جزوه':'جزوه منتشر نشده');
 node.append(mark,el('strong','',c.title),action);
 if(node.tagName!=='BUTTON')return node;
 const wrap=el('div');wrap.append(node);const list=el('div','files');list.hidden=true;wrap.append(list);
 if(files.length===1){bindDownload(node,files[0])}
 else{node.setAttribute('aria-expanded','false');node.onclick=()=>{list.hidden=!list.hidden;node.setAttribute('aria-expanded',String(!list.hidden))};
 for(const f of files){const b=el('button','download','دانلود '+f.title);b.type='button';list.append(b);bindDownload(b,f)}}
 return wrap
}
function render(){const current=courses.filter(c=>!videoData(c)&&c.term_id===$('terms').value);const iconFor=courseIconPicker();$('list').replaceChildren(...current.map(c=>videoTile(c,iconFor)));status(current.length?'':'برای این ترم هنوز درسی منتشر نشده است.')}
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
