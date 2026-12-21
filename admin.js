'use strict';
const $=id=>document.getElementById(id), status=s=>{$('status').textContent=s};
const cfg=window.PORTAL_CONFIG, login=$('login'), dash=$('dashboard'), t=$('termForm'), c=$('courseForm'), f=$('fileForm');
const input=(form,name)=>form.elements.namedItem(name);
const val=(form,name)=>input(form,name).value;
const checked=(form,name)=>input(form,name).checked;
const opt=(v,n)=>new Option(n,v);
async function result(p){const r=await p;if(r.error)throw r.error;return r.data}
let db,terms=[],courses=[],materials=[];
function manage(fn,report='ذخیره شد.') {return async e=>{e.preventDefault();const b=e.submitter??e.currentTarget;b.disabled=true;try{await fn(e);if(report)status(report)}catch(err){status(err instanceof Error && err.message.startsWith('!')?err.message.slice(1):'عملیات کامل نشد. مجوز و اتصال اینترنت را بررسی کن.')}finally{b.disabled=false}}}
function field(flag,id){input(t,flag).checked=!!id}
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
const v=$('videos');
function refreshVideos(){
 if(!v)return;
 const prior=val(v,'parentCourse'),parents=courses.filter(x=>x.action==='pdf');
 input(v,'parentCourse').replaceChildren(...parents.map(x=>opt(x.id,x.title)));
 if(parents.some(x=>x.id===prior))input(v,'parentCourse').value=prior;
 v.querySelector('fieldset').disabled=!parents.length;
 listVideos();
}
function listVideos(){
 const items=courses.filter(x=>videoData(x)?.course===val(v,'parentCourse'));
 input(v,'sessionId').replaceChildren(opt('','ویدیوی جدید'),...items.map(x=>opt(x.id,x.title)));
 editVideo();
}
function editVideo(){
 const row=courses.find(x=>x.id===val(v,'sessionId')),data=row&&videoData(row);
 input(v,'caption').value=row?.title||'';
 input(v,'asset').value=data?.url||'';
 input(v,'mb').value=data?.size||'';
 input(v,'visible').checked=!!row?.published;
 $('removeVideo').disabled=!row;
}
if(v){
input(v,'parentCourse').onchange=listVideos;
input(v,'sessionId').onchange=editVideo;
v.onsubmit=manage(async()=>{
 const parent=courses.find(x=>x.id===val(v,'parentCourse')&&x.action==='pdf');
 const id=val(v,'sessionId'),url=videoURL(val(v,'asset')),title=val(v,'caption').trim();
 if(!parent||!url||!title)throw Error('!عنوان و لینک مستقیم فایل در Releases همین سایت را بررسی کن.');
 const data={title,term_id:parent.term_id,action:'external',sort_order:parent.sort_order,external_url:url+'#'+new URLSearchParams({'ks-video':parent.id,mb:val(v,'mb')}),published:checked(v,'visible')};
 const q=db.from('ks_courses');
 await result((id?q.update(data).eq('id',id).eq('action','external'):q.insert(data)).select('id').single());
 await loadTerm();
});
$('removeVideo').onclick=manage(async()=>{
 const id=val(v,'sessionId');
 if(!id||!confirm('لینک حذف شود؟ فایل در گیت‌هاب باقی می‌ماند.'))return;
 await result(db.from('ks_courses').delete().eq('id',id).eq('action','external').select('id').single());
 await loadTerm();status('لینک حذف شد.');
},'');
}
function termFlags(){const x=terms.find(x=>x.id===val(t,'term'));field('archive',x?.archived);field('public',x?.published)}
function courseDetails(){
 const x=courses.find(x=>x.id===val(c,'id'));
 input(c,'title').value=x?.title??''; input(c,'sort').value=x?.sort_order??0;input(c,'action').value=x?.action??'pdf';input(c,'url').value=x?.external_url??'';input(c,'public').checked=!!x?.published;urlMode()
}
function urlMode(){const external=val(c,'action')!=='pdf';$('urlLabel').hidden=!external;input(c,'url').required=external}
async function refresh(preferred){
 terms=await result(db.from('ks_terms').select('*').order('created_at',{ascending:false}));
 const current=preferred||val(t,'term');input(t,'term').replaceChildren(...terms.map(a=>opt(a.id,a.title+(a.archived?' (آرشیو)':''))));
 if(terms.some(a=>a.id===current))input(t,'term').value=current;
 await loadTerm();
}
async function loadTerm(){
 termFlags();const id=val(t,'term');
 courses=id?await result(db.from('ks_courses').select('*').eq('term_id',id).order('sort_order').order('title')):[];
 input(c,'id').replaceChildren(opt('','درس جدید'),...courses.filter(x=>!videoData(x)).map(x=>opt(x.id,x.title+' · '+x.sort_order)));
 input(f,'course').replaceChildren(...courses.filter(x=>x.action==='pdf').map(x=>opt(x.id,x.title+' · '+x.sort_order)));
 c.querySelector('fieldset').disabled=!id;
 f.querySelector('fieldset').disabled=!val(f,'course');
 courseDetails();refreshVideos();await loadFiles();
}
async function loadFiles(){
 let id=val(f,'course');materials=id?await result(db.from('ks_materials').select('*').eq('course_id',id).order('created_at',{ascending:false})):[];
 const list=$('materials');list.replaceChildren();
 for(const m of materials){const li=document.createElement('li');li.textContent=m.title+' · '+(m.published?'منتشرشده':'پیش‌نویس');
 const b=document.createElement('button');b.type='button';b.textContent=m.published?'مخفی‌کردن':'انتشار';b.onclick=manage(async()=>{await result(db.from('ks_materials').update({published:!m.published}).eq('id',m.id).select('id').single());await loadFiles()});
 const rep=document.createElement('button');rep.type='button';rep.textContent='جایگزینی PDF';rep.onclick=()=>{const picker=document.createElement('input');picker.type='file';picker.accept='.pdf,application/pdf';picker.onchange=()=>replace(m,picker.files[0]);picker.click()};li.append(b,rep);list.append(li)}
}
async function upload(pdf,course){
 if(!pdf||!pdf.name.toLowerCase().endsWith('.pdf')||!pdf.size||pdf.size>26214400||await pdf.slice(0,5).text()!=='%PDF-')throw new Error('!فایل باید PDF سالم و حداکثر ۲۵ مگابایت باشد.');
 const path=course+'/'+crypto.randomUUID()+'.pdf';
 await result(db.storage.from('ks-handouts').upload(path,pdf,{contentType:'application/pdf',upsert:false}));return path;
}
async function replace(m,pdf){
 if(!pdf)return;
 try{const path=await upload(pdf,m.course_id);try{await result(db.from('ks_materials').update({path}).eq('id',m.id).select('id').single())}
 catch(err){await db.storage.from('ks-handouts').remove([path]);throw err}
 const cleanup=await db.storage.from('ks-handouts').remove([m.path]);await loadFiles();status(cleanup.error?'جزوه جایگزین شد؛ فایل قبلی دیگر عمومی نیست ولی پاک نشد.':'جزوه جایگزین شد.')}
 catch(err){status(err.message?.startsWith('!')?err.message.slice(1):'جایگزینی انجام نشد.')}
}
async function show(){
 const {session}=await result(db.auth.getSession());const allowed=session&&await result(db.rpc('ks_portal_is_admin'));
 dash.hidden=!allowed;login.hidden=!!allowed;
 if(allowed){status('');await refresh()}else if(session){await db.auth.signOut();status('این حساب مجوز مدیریت پورتال را ندارد.')}
}
const valid=cfg?.url==='https://ewsgflotceojahieireb.supabase.co'&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(cfg?.key);
if(!valid){status('اتصال Supabase هنوز تنظیم نشده است.')}
else{
 db=supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'ks-portal-admin',detectSessionInUrl:false}});
 login.onsubmit=manage(async()=>{try{await result(db.auth.signInWithPassword({email:val(login,'email'),password:val(login,'password')}))}catch{throw new Error('!ورود انجام نشد. ایمیل و رمز مدیر را بررسی کن.')}finally{input(login,'password').value=''}await show()},'');
 $('logout').onclick=manage(async()=>{await result(db.auth.signOut());await show()},'از پنل خارج شدی.');
 input(t,'term').onchange=manage(loadTerm,'');
 input(c,'id').onchange=courseDetails;input(c,'action').onchange=urlMode;
 input(f,'course').onchange=manage(loadFiles,'');
 t.onsubmit=manage(async e=>{const id=val(t,'term'),mode=e.submitter?.value,title=val(t,'title').trim();if(mode==='add'||mode==='rename'){if(!title)throw new Error('!نام ترم را بنویس.');if(mode==='add'){const out=await result(db.from('ks_terms').insert({title}).select('id').single());input(t,'title').value='';await refresh(out.id);return}await result(db.from('ks_terms').update({title}).eq('id',id).select('id').single());input(t,'title').value=''}else{await result(db.from('ks_terms').update({published:checked(t,'public'),archived:checked(t,'archive')}).eq('id',id).select('id').single())}await refresh(id)});
 c.onsubmit=manage(async()=>{const id=val(c,'id'),term_id=val(t,'term'),action=val(c,'action'),title=val(c,'title').trim(),sort_order=Number(val(c,'sort'));if(!title||!term_id)throw new Error('!ترم و نام درس را مشخص کن.');let external_url=null;if(action!=='pdf'){let u;try{u=new URL(val(c,'url').trim())}catch{throw new Error('!آدرس معتبر نیست.')}if(u.protocol!=='https:'||u.username||u.password||(action==='rubika'&&(u.origin!=='https://rubika.ir'||!/^\/joinc\/[A-Za-z0-9]+$/.test(u.pathname)||u.search||u.hash)))throw new Error('!لینک معتبر HTTPS وارد کن.');external_url=u.href}const data={term_id,title,sort_order,action,external_url,published:checked(c,'public')};if(id)await result(db.from('ks_courses').update(data).eq('id',id).select('id').single());else await result(db.from('ks_courses').insert(data).select('id').single());await loadTerm()});
 f.onsubmit=manage(async()=>{const course_id=val(f,'course'),title=val(f,'title').trim();if(!title||!course_id)throw new Error('!عنوان و درس را مشخص کن.');const path=await upload(input(f,'file').files[0],course_id);try{await result(db.from('ks_materials').insert({course_id,title,path,published:checked(f,'public')}))}catch(err){await db.storage.from('ks-handouts').remove([path]);throw err}input(f,'title').value='';input(f,'file').value='';await loadFiles()},'جزوه بارگذاری شد.');
 show().catch(()=>status('ارتباط پنل با Supabase برقرار نشد.'));
}
