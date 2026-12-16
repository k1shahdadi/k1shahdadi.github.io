'use strict';
/* Course and action icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors. 24×24 grid, 2px stroke. */
const ICONS={
 folderCode:[["path",{"d":"M10 10.5 8 13l2 2.5"}],["path",{"d":"m14 10.5 2 2.5-2 2.5"}],["path",{"d":"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"}]],
 smartphone:[["rect",{"x":"6","y":"2","width":"12","height":"20","rx":"2","ry":"2"}],["path",{"d":"M12 18h.01"}]],
 tabletSmartphone:[["path",{"d":"M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-4.4"}],["path",{"d":"M7 18h.01"}],["rect",{"x":"3","y":"8","width":"8","height":"14","rx":"2"}]],
 appWindow:[["rect",{"x":"2","y":"4","width":"20","height":"16","rx":"2"}],["path",{"d":"M14 4v4"}],["path",{"d":"M18 4v4"}],["path",{"d":"M2 8h20"}]],
 palette:[["path",{"d":"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{"cx":"13.5","cy":"6.5","r":".5","fill":"currentColor"}],["circle",{"cx":"17.5","cy":"10.5","r":".5","fill":"currentColor"}],["circle",{"cx":"6.5","cy":"12.5","r":".5","fill":"currentColor"}],["circle",{"cx":"8.5","cy":"7.5","r":".5","fill":"currentColor"}]],
 gamepad:[["line",{"x1":"6","x2":"10","y1":"12","y2":"12"}],["line",{"x1":"8","x2":"8","y1":"10","y2":"14"}],["line",{"x1":"15","x2":"15.01","y1":"13","y2":"13"}],["line",{"x1":"18","x2":"18.01","y1":"11","y2":"11"}],["rect",{"width":"20","height":"12","x":"2","y":"6","rx":"2"}]],
 network:[["rect",{"x":"16","y":"16","width":"6","height":"6","rx":"1"}],["rect",{"x":"2","y":"16","width":"6","height":"6","rx":"1"}],["rect",{"x":"9","y":"2","width":"6","height":"6","rx":"1"}],["path",{"d":"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{"d":"M12 12V8"}]],
 database:[["ellipse",{"cx":"12","cy":"5","rx":"9","ry":"3"}],["path",{"d":"M3 5v14a9 3 0 0 0 18 0V5"}],["path",{"d":"M3 12a9 3 0 0 0 18 0"}]],
 code:[["path",{"d":"m16 18 6-6-6-6"}],["path",{"d":"m8 6-6 6 6 6"}]],
 cpu:[["path",{"d":"M12 20v2"}],["path",{"d":"M12 2v2"}],["path",{"d":"M17 20v2"}],["path",{"d":"M17 2v2"}],["path",{"d":"M2 12h2"}],["path",{"d":"M2 17h2"}],["path",{"d":"M2 7h2"}],["path",{"d":"M20 12h2"}],["path",{"d":"M20 17h2"}],["path",{"d":"M20 7h2"}],["path",{"d":"M7 20v2"}],["path",{"d":"M7 2v2"}],["rect",{"x":"4","y":"4","width":"16","height":"16","rx":"2"}],["rect",{"x":"8","y":"8","width":"8","height":"8","rx":"1"}]],
 server:[["rect",{"width":"20","height":"8","x":"2","y":"2","rx":"2","ry":"2"}],["rect",{"width":"20","height":"8","x":"2","y":"14","rx":"2","ry":"2"}],["line",{"x1":"6","x2":"6.01","y1":"6","y2":"6"}],["line",{"x1":"6","x2":"6.01","y1":"18","y2":"18"}]],
 folderKanban:[["path",{"d":"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2"}],["path",{"d":"M8 10v4"}],["path",{"d":"M12 10v2"}],["path",{"d":"M16 10v6"}]],
 circuitBoard:[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M11 9h4a2 2 0 0 0 2-2V3"}],["circle",{"cx":"9","cy":"9","r":"2"}],["path",{"d":"M7 21v-4a2 2 0 0 1 2-2h4"}],["circle",{"cx":"15","cy":"15","r":"2"}]],
 databaseZap:[["ellipse",{"cx":"12","cy":"5","rx":"9","ry":"3"}],["path",{"d":"M3 5v14a9 3 0 0 0 12 2.84"}],["path",{"d":"M21 5v3"}],["path",{"d":"m21 12-3 5h4l-3 5"}],["path",{"d":"M3 12a9 3 0 0 0 11.59 2.87"}]],
 messages:[["path",{"d":"M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"}],["path",{"d":"M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"}]],
 globe:[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{"d":"M2 12h20"}]],
 shieldCheck:[["path",{"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{"d":"m9 12 2 2 4-4"}]],
 fileCode:[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M10 12.5 8 15l2 2.5"}],["path",{"d":"m14 12.5 2 2.5-2 2.5"}]],
 monitor:[["rect",{"width":"20","height":"14","x":"2","y":"3","rx":"2"}],["line",{"x1":"8","x2":"16","y1":"21","y2":"21"}],["line",{"x1":"12","x2":"12","y1":"17","y2":"21"}]],
 computer:[["path",{"d":"M12 18h6"}],["path",{"d":"M6 18h.01"}],["path",{"d":"M8 6h1"}],["rect",{"x":"2","y":"14","width":"20","height":"8","rx":"2"}],["rect",{"x":"4","y":"2","width":"16","height":"12","rx":"2"}]],
 bookOpen:[["path",{"d":"M12 5v16"}],["path",{"d":"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]],
 download:[["path",{"d":"M12 15V3"}],["path",{"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{"d":"m7 10 5 5 5-5"}]],
 externalLink:[["path",{"d":"M15 3h6v6"}],["path",{"d":"M10 14 21 3"}],["path",{"d":"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]
};
// Course title → icon. Titles are compared after normalising spacing, ZWNJ, digits and Arabic letter forms,
// so small spelling differences entered in the admin panel still match. A list means repeated titles,
// assigned in display order (e.g. the two «پروژه» courses).
const COURSE_ICONS={
 'پروژه':['folderCode','folderKanban'],
 'برنامه‌نویسی موبایل ۱':'smartphone',
 'برنامه‌نویسی موبایل ۲':'tabletSmartphone',
 'نرم‌افزارهای توسعه موبایل':'appWindow',
 'آزمایشگاه گرافیک و متحرک‌سازی':'palette',
 'بازی‌سازی':'gamepad',
 'نصب و راه‌اندازی شبکه':'network',
 'آزمایشگاه پایگاه داده ۲':'database',
 'آزمایشگاه زبان‌های برنامه‌نویسی':'code',
 'برنامه‌نویسی سخت‌افزار':'cpu',
 'کارگاه شبکه‌های کامپیوتری':'server',
 'مدار منطقی':'circuitBoard',
 'آزمایشگاه پایگاه داده‌ها':'databaseZap',
 'اصول و فنون و مذاکره':'messages',
 'مبانی شبکه‌های کامپیوتری':'globe',
 'امنیت شبکه':'shieldCheck',
 'مبانی برنامه‌سازی و ویژوال بیسیک (جبرانی)':'fileCode',
 'مبانی کامپیوتر و کارگاه (جبرانی)':'monitor',
 'آشنایی با نصب و راه‌اندازی کامپیوتر (جبرانی)':'computer'
};
const iconKey=s=>String(s).normalize('NFC').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\s‌‍‏‎()（）]/g,'');
const COURSE_ICON_INDEX=new Map(Object.entries(COURSE_ICONS).map(([k,v])=>[iconKey(k),v]));
function svgIcon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'24',height:'24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'icon'}))svg.setAttribute(k,v);
 for(const [tag,attrs] of ICONS[name]||ICONS.bookOpen){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);svg.append(e)}
 return svg;
}
// Returns a function that picks the icon for each course; repeated titles get their next listed icon.
function courseIconPicker(){
 const seen=new Map();
 return title=>{const k=iconKey(title),v=COURSE_ICON_INDEX.get(k);if(!Array.isArray(v))return v||'bookOpen';const n=seen.get(k)||0;seen.set(k,n+1);return v[Math.min(n,v.length-1)]};
}
