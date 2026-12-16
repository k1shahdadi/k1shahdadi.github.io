'use strict';
const $=id=>document.getElementById(id);
const status=(s)=>{$('status').textContent=s};
const cfg=window.PORTAL_CONFIG;
const configured=cfg?.url==='https://ewsgflotceojahieireb.supabase.co' && /^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg?.key);
function el(tag,cls,label){const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a}
function cleanLink(c){try {const u=new URL(c.external_url);if(u.protocol!=='https:'||u.username||u.password)return null;if(c.action==='rubika'&&(u.origin!=='https://rubika.ir'||!/^\/joinc\/[A-Za-z0-9]+$/.test(u.pathname)||u.search||u.hash))return null;return u.href}catch{return null}}
async function result(p){const r=await p;if(r.error)throw r.error;return r.data}
let db,terms=[],courses=[],materials=[];
async function download(f){
  const blob=await result(db.storage.from('ks-handouts').download(f.path));
  const url=URL.createObjectURL(blob);
  const a=el('a');a.href=url;a.download=f.title.replace(/[\\/:*?"<>|]/g,'-').replace(/\.pdf$/i,'')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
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
 const run=async (f,b)=>{b.disabled=true;try{await download(f);status('دانلود جزوه شروع شد.')}catch{status('دانلود انجام نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.')}finally{b.disabled=false}};
 if(files.length===1){node.onclick=()=>run(files[0],node)}
 else{node.setAttribute('aria-expanded','false');node.onclick=()=>{list.hidden=!list.hidden;node.setAttribute('aria-expanded',String(!list.hidden))};
 for(const f of files){const b=el('button','download','دانلود '+f.title);b.type='button';b.onclick=()=>run(f,b);list.append(b)}}
 return wrap
}
function render(){const current=courses.filter(c=>c.term_id===$('terms').value);const iconFor=courseIconPicker();$('list').replaceChildren(...current.map(c=>tile(c,iconFor)));status(current.length?'':'برای این ترم هنوز درسی منتشر نشده است.')}
async function init(){
 if(!configured){status('اتصال جزوات هنوز راه‌اندازی نشده است.');$('terms').disabled=true;return}
 db=supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 status('در حال دریافت دروس…');
 [terms,courses,materials]=await Promise.all([
 result(db.from('ks_terms').select('id,title,archived').order('archived').order('created_at',{ascending:false})),
 result(db.from('ks_courses').select('id,term_id,title,action,external_url').order('sort_order').order('title')),
 result(db.from('ks_materials').select('id,course_id,title,path').order('created_at',{ascending:false}))]);
 $('terms').replaceChildren(...terms.map(t=>new Option(t.title+(t.archived?' (آرشیو)':''),t.id)));
 $('terms').disabled=!terms.length;$('terms').onchange=render;render()
}
init().catch(()=>status('ارتباط با فهرست دروس برقرار نشد. لطفاً دوباره تلاش کنید.'));
