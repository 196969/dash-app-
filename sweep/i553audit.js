// Item 553 Pass 1 · node sweep/i553audit.js <index-url> <out.json> [mode]
// Walks every sidebar screen in a fresh firm book and a fresh customer book, at 1300 px, and records, per screen:
//  · text faults: NaN, Infinity, undefined, [object Object], null shown as a value, a negative day count, a share above 100%;
//  · page errors;
//  · charts: SVG charts in main, their marks, marks carrying a <title> (the hover tip reads it), marks that drill (click), marks reachable by keyboard;
//  · the Item 494 chart engine boxes (.dr-chart) and the state each declares.
// Proved able to fail: a planted page (mode "probe") carries one of each text fault and an SVG with no titles.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const MODE=process.argv[4]||'';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NAV=JSON.parse(fs.readFileSync(__dirname+'/nav-screens.json','utf8'));
const screens=[];(function walk(x){if(Array.isArray(x)){if(x.length===2&&typeof x[0]==='string'&&typeof x[1]==='string'){screens.push(x);return;}x.forEach(walk);}})(NAV);
const READ=`(()=>{const m=document.querySelector('main');if(!m)return null;const t=m.innerText;const f=[];
 const pat=[[/\\bNaN\\b/,'NaN'],[/\\bInfinity\\b/,'Infinity'],[/\\bundefined\\b/,'undefined'],[/\\[object Object\\]/,'[object Object]'],[/(^|[:·]\\s*)null\\s*$/m,'null as a value'],[/(^|\\s)-\\d+(\\.\\d+)?\\s*(days|day)\\b/,'negative day count'],[/\\$-\\d/,'dollar sign before a minus']];
 pat.forEach(([re,n])=>{const k=t.match(re);if(k){const i=t.indexOf(k[0]);f.push(n+': "'+t.slice(Math.max(0,i-60),i+40).replace(/\\n/g,' / ')+'"');}});
 const pct=[...t.matchAll(/(\\d{3,}(?:\\.\\d+)?)%\\s*(share|of)\\b/gi)].filter(x=>Number(x[1])>100).map(x=>x[0]);if(pct.length)f.push('share above 100%: '+pct.slice(0,3).join(', '));
 const svgs=[...m.querySelectorAll('svg')].filter(s=>s.getBoundingClientRect().width>60&&s.querySelectorAll('rect,circle,path,polyline,line').length>2);
 let marks=0,titled=0,drill=0,keyb=0,named=0;svgs.forEach(s=>{const ms=[...s.querySelectorAll('rect,circle,path,polygon')].filter(e=>{const r=e.getBoundingClientRect();return r.width>1||r.height>1;});marks+=ms.length;
  ms.forEach(e=>{const ti=e.querySelector(':scope > title');if(ti&&ti.textContent.trim())titled++;if(e.classList.contains('ck-drill')||e.closest('.ck-drill')||e.getAttribute('role')==='button'||getComputedStyle(e).cursor==='pointer')drill++;if(e.tabIndex>=0||(e.closest('[tabindex]')&&e.closest('[tabindex]').tabIndex>=0))keyb++;});
  if(s.getAttribute('aria-label')||s.getAttribute('role')==='img'||s.querySelector(':scope > title'))named++;});
 const dr=[...m.querySelectorAll('.dr-chart')].map(e=>{try{return (JSON.parse(e.getAttribute('data-chart')||'{}').state)||'?';}catch(x){return 'bad';}});
 return {txt:(window.__I553TXT?t:''),f,charts:svgs.length,marks,titled,drill,keyb,named,dr,len:t.length};})()`;
(async()=>{const b=await chromium.launch();const R={screens:{},summary:{}};const bad=[];
 
 const seed=async p=>{const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
  await go('salechain');for(let k=0;k<4;k++){const c=p.locator('main .chain-go');if(!await c.count())break;await c.first().click();await sleep(700);}
  for(const n of [0,1]){await go('engtemplates');const u=p.locator('main button',{hasText:'Use this template'});if(await u.count()>n){await u.nth(n).click();await sleep(700);}}
  await go('erppo');const fill=async(l,v)=>{await p.locator('main [aria-label="'+l+'"]').first().fill(v);await sleep(120);};
  for(const [n,v,a] of [['PO-0001','Acme Steel','1000'],['PO-0002','Bolt Co','500']]){await fill('PO number',n);await fill('Vendor',v);await fill('Amount',a);await p.locator('main button',{hasText:'Raise the PO'}).click();await sleep(500);}};

 const run=async(label,url,doSeed)=>{const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
  const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
  if(MODE.endsWith('txt'))await ctx.addInitScript('window.__I553TXT=1');await p.goto(url,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
  if(doSeed){try{await seed(p);}catch(e){R.seedErr=String(e.message).slice(0,200);}}
  for(const [h,name] of screens){errs=[];await p.evaluate(h=>{location.hash=h},h);await sleep(1100);
   let r=null;try{r=await p.evaluate(READ);}catch(e){r={f:['read failed '+String(e.message).slice(0,80)]};}
   if(!r)r={f:['no main']};if(errs.length)r.f.push('page error: '+errs[0]);R.screens[label+':'+h]=Object.assign({name},r);}
  await ctx.close();};
 if(MODE==='probe'){const ctx=await b.newContext();const p=await ctx.newPage();await p.setContent('<main><div>Blended DSO -254 days</div><div>Margin NaN</div><div>Value: undefined</div><div>Share 140% of revenue</div><svg width="300" height="100"><rect x="0" y="0" width="50" height="50"/><rect x="60" y="0" width="50" height="50"/><rect x="120" y="0" width="50" height="50"/></svg></main>');
  const r=await p.evaluate(READ);fs.writeFileSync(OUT,JSON.stringify(r,null,1));const ok=r.f.some(x=>/negative day/.test(x))&&r.f.some(x=>/NaN/.test(x))&&r.f.some(x=>/undefined/.test(x))&&r.f.some(x=>/share above/.test(x))&&r.charts===1&&r.titled===0;
  console.log('i553audit: probe '+(ok?'caught every planted fault':'MISSED: '+JSON.stringify(r)));await b.close();process.exit(ok?0:1);}
 if(MODE.startsWith('seeded')){await run('seed',URL_,true);}else{await run('firm',URL_);await run('cust',URL_+'?book=customer&co=31');}
 let ch=0,mk=0,ti=0,dr=0,kb=0,nm=0,faults=0;Object.entries(R.screens).forEach(([k,v])=>{ch+=v.charts||0;mk+=v.marks||0;ti+=v.titled||0;dr+=v.drill||0;kb+=v.keyb||0;nm+=v.named||0;if(v.f&&v.f.length){faults+=v.f.length;v.f.forEach(x=>bad.push('i553audit: '+k+' ('+v.name+') '+x));}});
 R.summary={screens:screens.length,charts:ch,marks:mk,titled:ti,drill:dr,keyboard:kb,namedCharts:nm,faults};
 fs.writeFileSync(OUT,JSON.stringify(R,null,1));bad.forEach(x=>console.log(x.slice(0,400)));console.log('i553audit: '+JSON.stringify(R.summary));await b.close();process.exit(bad.length?1:0);})();
