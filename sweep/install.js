// Item 547 · the eleven standalones install as apps, and Dash Mentorship's matching and calendar read their records.
//   node sweep/install.js <base-url-ending-in-slash> <out.json>
// Per page: the manifest link, the manifest's own id, start page and display, every icon's real PNG size against its claim,
// the Apple icon, the service worker in control after a reload, and Chrome's own installability check (Page.getInstallabilityErrors).
// On Mentorship, the samples are loaded through the kit's own Load sample writer, then two known answers are read:
// matching names member A matched, member B offered mentor B and member C with no place free; the calendar lists exactly
// the dated records the stored rows hold for its two months. Exit 1 on any fault; the last line names each one.
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');
const BASE=process.argv[2];const OUT=process.argv[3];
const PAGES={command:'Dash Command',books:'Dash Books',growth:'Dash Growth',projects:'Dash Operations',people:'Dash People',learn:'Dash Learn',portal:'Dash Client Portal',legal:'Dash Legal',acquisitions:'Dash Deals',connectors:'Dash Systems',mentorship:'Dash Mentorship'};
const WANT=['Sample member B · The First-Time Owner · unmatched · offer Sample mentor B (0 of 3 places used)',
 'Sample member C · Operations at Scale · unmatched · no mentor holding this seat has a place free',
 'Sample member A · Operations at Scale · matched to Sample mentor A (1 of 1 places used)'];
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'install-'));   // a profile on disk: Chrome refuses to install from an off-the-record context
 const opt={viewport:{width:1200,height:900}};let ctx,how;   // full Chromium in new headless mode: the headless shell answers no installability error even with no manifest
 try{ctx=await chromium.launchPersistentContext(dir,Object.assign({channel:'chromium'},opt));how='channel chromium'}
 catch(e){ctx=await chromium.launchPersistentContext(dir,Object.assign({headless:false,args:['--headless=new']},opt));how='--headless=new'}
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:{ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}},headers:{'access-control-allow-origin':'*'}}));
 const bad=[],rep={};let n=0;
 {const p=await ctx.newPage();await p.goto(BASE+'apps.html',{waitUntil:'load'});await p.waitForTimeout(800);   // known answer: a page with no manifest must be refused, or the check below cannot fail
  const c=await ctx.newCDPSession(p);let e=[];try{e=(await c.send('Page.getInstallabilityErrors')).installabilityErrors||[]}catch(x){e=[{errorId:'cdp: '+x.message}]}
  rep.__probe={how,errors:e.map(x=>x.errorId)};if(!e.some(x=>x.errorId==='no-manifest'))bad.push('probe: Chrome reports '+(e.map(x=>x.errorId).join(', ')||'no error')+' for apps.html, which has no manifest; the installability check cannot fail in this browser ('+how+')');await p.close();}
 for(const [k,name] of Object.entries(PAGES)){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const url=BASE+'app-'+k+'.html';await p.goto(url,{waitUntil:'load'});await p.waitForTimeout(1200);await p.reload({waitUntil:'load'});
  await p.waitForFunction(()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller),null,{timeout:8000}).catch(()=>{});
  const r=await p.evaluate(async()=>{const png=async u=>{try{const res=await fetch(u,{cache:'no-store'});if(!res.ok)return{u,status:res.status};const b=new Uint8Array(await res.arrayBuffer());
     const sig=b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47;const dv=new DataView(b.buffer);return{u,png:sig,w:sig?dv.getUint32(16):0,h:sig?dv.getUint32(20):0}}catch(e){return{u,err:String(e)}}};
    const L=document.querySelector('link[rel="manifest"]');const out={href:L?L.getAttribute('href'):null,sw:navigator.serviceWorker&&navigator.serviceWorker.controller?navigator.serviceWorker.controller.scriptURL:null};
    const A=document.querySelector('link[rel="apple-touch-icon"]');out.apple=A?await png(new URL(A.getAttribute('href'),location.href).href):null;
    if(L){try{const res=await fetch(new URL(L.getAttribute('href'),location.href).href,{cache:'no-store'});out.man=await res.json();out.icons=[];for(const i of out.man.icons||[])out.icons.push(Object.assign({sizes:i.sizes,type:i.type,src:i.src},await png(new URL(i.src,res.url).href)));}catch(e){out.manErr=String(e)}}
    return out;});
  const cdp=await ctx.newCDPSession(p);let inst=null;try{inst=(await cdp.send('Page.getInstallabilityErrors')).installabilityErrors||[]}catch(e){inst=[{errorId:'cdp: '+e.message}]}
  r.installErrors=inst;r.errs=errs;rep[k]=r;const f=[];
  if(!r.href)f.push(k+' has no install manifest');
  else if(!r.man)f.push(k+' manifest does not parse ('+(r.manErr||'')+')');
  else{const m=r.man;if(m.id!=='app-'+k+'.html')f.push(k+' manifest id reads '+m.id);if(m.start_url!=='app-'+k+'.html')f.push(k+' manifest starts at '+m.start_url);
   if(m.display!=='standalone')f.push(k+' manifest display reads '+m.display);if(m.short_name!==name)f.push(k+' manifest short name reads '+m.short_name);
   ['192x192','512x512'].forEach(s=>{if(!(m.icons||[]).some(i=>i.sizes===s))f.push(k+' manifest has no '+s+' icon')});
   (r.icons||[]).forEach(i=>{if(!i.png)f.push(k+' icon '+i.src+' is not a PNG ('+(i.status||i.err||'bad bytes')+')');else if(i.w+'x'+i.h!==i.sizes)f.push(k+' icon '+i.src+' claims '+i.sizes+' and is '+i.w+'x'+i.h)});}
  if(!r.apple||!r.apple.png||r.apple.w!==180)f.push(k+' Apple home-screen icon is not a 180 px PNG');
  if(!r.sw||!/\/sw\.js$/.test(r.sw))f.push(k+' is not controlled by sw.js after a reload');
  if(inst.length)f.push(k+' Chrome installability errors: '+inst.map(e=>e.errorId).join(', '));
  if(errs.length)f.push(k+' page error: '+errs[0].slice(0,120));
  if(k==='mentorship'){
   const nb=await p.locator('button:has-text("Load sample")').count();for(let i=0;i<nb;i++){await p.locator('button:has-text("Load sample")').nth(i).click();await p.waitForTimeout(120);}
   await p.waitForTimeout(600);
   const v=await p.evaluate(()=>{const cards=[...document.querySelectorAll('.kd-card')];const c=t=>cards.find(x=>(x.querySelector('h4')||{}).textContent===t);const M=c('Mentor matching'),C=c('Session calendar');
    const D=JSON.parse(localStorage.getItem('dashkit-mentorship')||'{}');const t=new Date();t.setHours(0,0,0,0);const W=[0,1].map(i=>{const m=new Date(t.getFullYear(),t.getMonth()+i,1);return[m.getFullYear(),m.getMonth()]});
    const inW=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));return!!m&&W.some(w=>w[0]===+m[1]&&w[1]===+m[2]-1)};let want=0;   // the records' own count, read from the stored rows
    (D.sessions||[]).forEach(r=>{if(inW(r.date))want++;if(!r.kept&&inW(r.due))want++});(D.goals||[]).forEach(r=>{if(!r.done&&inW(r.by))want++});(D.hours||[]).forEach(r=>{if(inW(r.date))want++});
    return{lines:M?[...M.querySelectorAll('.kd-ins li')].map(x=>x.textContent):null,shown:C?[...C.querySelectorAll('[data-cal-n]')].reduce((a,x)=>a+ +x.getAttribute('data-cal-n'),0):null,want,hours:(D.hours||[]).length,mentors:(D.mentors||[]).length}});
   r.mentorship=v;
   if(!v.lines)f.push('mentorship matching: the Mentor matching view is missing');
   else WANT.forEach((w,i)=>{if(v.lines[i]!==w)f.push('mentorship matching: member '+'BCA'[i]+' reads "'+(v.lines[i]||'nothing')+'", wanted "'+w+'"')});
   if(v.shown===null)f.push('mentorship calendar: the Session calendar is missing');
   else if(v.shown!==v.want)f.push('mentorship calendar: the calendar lists '+v.shown+' dated items, the records hold '+v.want);
   if(!(v.want>0&&v.hours>0))f.push('mentorship calendar: the samples put nothing dated in the window, so the calendar check proves nothing');}
  bad.push(...f);n++;await p.close();}
 fs.writeFileSync(OUT,JSON.stringify(rep,null,1));await ctx.close();fs.rmSync(dir,{recursive:true,force:true});
 const m=rep.mentorship&&rep.mentorship.mentorship;
 console.log(bad.length?'install: faults '+bad.map(x=>'install: '+x).join('; '):'install: '+n+' standalones install with their own manifest, sized PNG icons and sw.js in control, Chrome reports no installability error; mentorship matching reads members A, B and C as known, and the calendar lists the '+(m?m.want:'?')+' dated records its two months hold');
 process.exit(bad.length?1:0);})();
