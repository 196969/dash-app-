// Item 523 · Dash Performance known answers: node perf.js <index-url> <expected.json> <out.json>
// expected.json is written by sweep.py from capability-register.json and the shipped files: the coverage and the colours worked out outside the app.
// 1 the Performance Brain draws one cell per register row (154 since Item 529) and its coverage equals the one worked out outside the app; no cell reads "claimed, not found" ·
// 2 GitHub fixture A gives pass rate 75%, change failure rate 25%, 0.9 deploys a week, 25 min commit to live, 48 h to restore, and green cells;
//   fixture B (a planted failed run on the newest commit) gives 60%, 40%, "still open", an off-target Quality lane and blue cells; GitHub unreachable gives Not run ·
// 3 Speed: a real reading on a normal load; the same page held back 4 s reads at least 3.5 s slower and off target; a browser that reports no vitals reads Blind ·
// 4 Use: three screens opened are counted, and no request carries the use log anywhere · 5 Outcome: a book with no invoices reads Empty; a Paid invoice
//   planted through the restore control moves invoiced and collected by its amount · 6 the Delivery and Use targets ruled on 2 Dec 2026 are shown, and Use is graded ·
// 7 the home card agrees with the board and opens it · 8 Excel export downloads · 9 reduce-motion leaves nothing running · 10 no sideways scroll at 390 px.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [URL_,EXP,OUT,ROOT]=process.argv.slice(2);const E=JSON.parse(fs.readFileSync(EXP,'utf8'));const base=URL_.replace(/#.*$/,'').replace(/index\.html$/,'');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const H=3600e3,D=24*H;const iso=t=>new Date(t).toISOString().replace(/\.\d+Z$/,'Z');
const run=(id,name,sha,concl,ago,mins,commitAgo)=>({id,name,head_sha:sha+'000000000000000000000000000000000',status:'completed',conclusion:concl,created_at:iso(Date.now()-ago),updated_at:iso(Date.now()-ago+mins*60e3),run_started_at:iso(Date.now()-ago),head_commit:{timestamp:iso(Date.now()-(commitAgo==null?ago:commitAgo))}});
const page=(id,sha,ago,leadMin)=>run(id,'pages build and deployment',sha,'success',ago,1,ago+leadMin*60e3-60e3);
const FA=[run(11,'Sweep','aaa1111','success',1*D,90),page(21,'aaa1111',1*D,10),run(12,'Sweep','bbb2222','success',3*D,90),page(22,'bbb2222',3*D,20),run(13,'Sweep','ccc3333','failure',5*D,90),page(23,'ccc3333',5*D,30),run(14,'Sweep','ddd4444','success',10*D,90),page(24,'ddd4444',10*D,40)];
const FB=[run(10,'Sweep','eee5555','failure',0.5*D,90),page(20,'eee5555',0.5*D,10)].concat(FA);
const JOBS={jobs:[{steps:[{name:'Control — the sweep must catch planted faults',conclusion:'success'},{name:'Full sweep — CEO area, the ten standalones and every sidebar dropdown',conclusion:'success'}]}]};
(async()=>{const bad=[];const R={};let b;
const ctxOf=async(o={})=>{const c=await b.newContext(Object.assign({viewport:{width:1400,height:950},serviceWorkers:'block',acceptDownloads:true},o.ctx||{}));
  await c.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;"+(o.init||''));
  await c.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:{ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}},headers:{'access-control-allow-origin':'*'}}));
  await c.route('https://api.github.com/**',r=>{if(o.gh==='abort')return r.abort();const u=r.request().url();const F=o.gh||FA;if(/\/jobs/.test(u))return r.fulfill({status:200,json:JOBS,headers:{'access-control-allow-origin':'*'}});return r.fulfill({status:200,json:{total_count:F.length,workflow_runs:F},headers:{'access-control-allow-origin':'*'}});});
  return c;};
const open=async(p,h)=>{await p.goto(base+'index.html#'+h,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});};
const readP=async p=>{for(let i=0;i<30;i++){const r=await p.evaluate(()=>{try{return window.DashPerf&&window.DashPerf.read()}catch(e){return null}});if(r&&r.cov!=null&&(r.gh||r.ghErr))return r;await sleep(500);}return await p.evaluate(()=>window.DashPerf&&window.DashPerf.read());};
const lane=(r,k)=>(r.lanes||[]).find(l=>l.key===k)||{};const tally=r=>r.cells.reduce((a,c)=>(a[c.col]=(a[c.col]||0)+1,a),{});
try{b=await chromium.launch();
// 1 + 2A + 3 normal + 4 + 6 + 7 + 8
const c1=await ctxOf();const p=await c1.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const reqs=[];p.on('request',q=>reqs.push({u:q.url(),m:q.method(),d:q.postData()||''}));
await open(p,'dash');await sleep(2500);await open(p,'brnsense');await sleep(2500);await open(p,'brnattend');await sleep(3000);
const A=await readP(p);R.A={cov:A.cov,colours:tally(A),lanes:A.lanes.map(l=>[l.key,l.state,l.main])};
const n=await p.locator('main .pf-card:not(.pf-home) .pf-n').count();const NC=E.cells||140;if(n!==NC)bad.push('perf: the Performance Brain draws '+n+' cells, wanted '+NC);
const kc=await p.locator('main .pf-card:not(.pf-home) .pf-kpi-cov .pf-kval').innerText().catch(()=>'');if(kc!==Math.round(A.cov)+'%')bad.push('perf: the coverage figure in the top strip reads '+kc+', the board '+Math.round(A.cov)+'%');
if(A.cov!==E.cov)bad.push('perf: coverage reads '+A.cov+'%, worked out outside the app as '+E.cov+'%');
const red=A.cells.filter(c=>c.col==='red');if(red.length)bad.push('perf: claimed but not found: '+red.map(c=>c.s+' · '+c.cap).join(', '));
const want=E.colours;const got=tally(A);['green','amber','grey'].forEach(k=>{if((got[k]||0)!==(want[k]||0))bad.push('perf: fixture A gives '+(got[k]||0)+' '+k+' cells, wanted '+(want[k]||0));});
const q=lane(A,'quality'),d=lane(A,'delivery');
if(!/pass rate 75% \(3 of 4\)/.test(q.main)||q.state!=='warn')bad.push('perf: fixture A Quality reads "'+q.main+'" ('+q.state+'), wanted pass rate 75% (3 of 4), needs attention');
if(!/0\.9 deploys a week/.test(d.main)||!/commit to live 25 min median/.test(d.main)||!/change failure rate 25%/.test(d.main)||!/time to restore 48 h median/.test(d.main))bad.push('perf: fixture A Delivery reads "'+d.main+'", wanted 0.9 a week, 25 min, 25%, 48 h');
const sp=lane(A,'speed');if(sp.state==='blind'||sp.state==='notrun'||A.vit.lcp==null)bad.push('perf: Speed reads '+sp.state+' on a normal load with no paint reading');
const us=lane(A,'use');const opens=+((us.main.match(/^(\d+) screen open/)||[])[1]||0);if(opens<3)bad.push('perf: Use counts '+opens+' screen opens after three were opened');
/* Item 534: the two targets ruled on 2 Dec 2026 are shown, and Use is graded from the opens counted above */
if(lane(A,'delivery').target.indexOf('At most one failed sweep open at a time, each restored within 24 hours')!==0)bad.push('perf: delivery target reads "'+lane(A,'delivery').target+'", not the target ruled');
if(lane(A,'use').target.indexOf('Dash opened on four business days a week, with Today and Books each used weekly')!==0)bad.push('perf: use target reads "'+lane(A,'use').target+'", not the target ruled');
if(opens>=3&&['ok','warn'].indexOf(us.state)<0)bad.push('perf: Use reads '+us.state+' with screens opened, wanted a graded state');
const oc=lane(A,'outcome');if(new Date().getFullYear()!==2027&&!/^Target not set/.test(oc.target))bad.push('perf: Outcome target reads "'+oc.target+'" outside 2027, wanted Target not set');
const dec=x=>{try{return decodeURIComponent(x)}catch(e){return x}};const leak=reqs.filter(x=>!x.u.startsWith(base)&&(/"days"|dash\.perf/.test(dec(x.u)+x.d)||(x.m!=='GET'&&/api\.github\.com/.test(x.u))));if(leak.length)bad.push('perf: usage data left the browser: '+leak.map(x=>x.m+' '+x.u.slice(0,80)).join(', '));
R.offsite=[...new Set(reqs.filter(x=>!x.u.startsWith(base)).map(x=>x.m+' '+x.u.replace(/\?.*/,'').slice(0,70)))];
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('main .pf-card:not(.pf-home) .pf-export').click()]);const xf=path.join(path.dirname(path.resolve(OUT)),'perf-export.xlsx');await dl.saveAs(xf);R.export=xf;
await p.locator('main .pf-card:not(.pf-home) .pf-lobe[data-lobe="books"]').click();await sleep(600);const rows=await p.locator('main .pf-capcard .pf-gr').count();if(rows!==14)bad.push('perf: clicking the Books lobe lists '+rows+' capabilities, wanted 14');
await open(p,'dash');await sleep(4000);const hv=await p.evaluate(()=>({cov:document.querySelector('main .pf-home .pf-cov')&&document.querySelector('main .pf-home .pf-cov').textContent,lanes:[...document.querySelectorAll('main .pf-home .pf-hlane')].map(x=>x.getAttribute('data-lane')+'='+x.getAttribute('data-state'))}));
const A2=await readP(p);if(hv.cov!==Math.round(A2.cov)+'%')bad.push('perf: the home card reads '+hv.cov+', the board '+Math.round(A2.cov)+'%');
const bl=A2.lanes.map(l=>l.key+'='+l.state).join();if(hv.lanes.join()!==bl)bad.push('perf: the home lanes read '+hv.lanes.join()+', the board '+bl);
await p.locator('main .pf-home .pf-open').click();await sleep(1500);const vw=await p.evaluate(()=>window.DashPerf.view());if(vw!=='brnattend')bad.push('perf: the home button opened '+vw+', wanted brnattend');
if(errs.length)bad.push('perf: page error '+errs[0].slice(0,100));await c1.close();
// 2B a planted failed run on the newest commit
const c2=await ctxOf({gh:FB});const p2=await c2.newPage();await open(p2,'brnattend');await sleep(3000);const B=await readP(p2);const qb=lane(B,'quality'),db=lane(B,'delivery');R.B={q:qb.main,d:db.main,colours:tally(B)};
if(!/pass rate 60% \(3 of 5\)/.test(qb.main)||qb.state!=='bad')bad.push('perf: fixture B Quality reads "'+qb.main+'" ('+qb.state+'), wanted 60% (3 of 5), off target');
if(!/change failure rate 40%/.test(db.main)||!/time to restore 48 h median/.test(db.main))bad.push('perf: fixture B Delivery reads "'+db.main+'", wanted 40% and 48 h');
if((tally(B).green||0)!==0||(tally(B).blue||0)!==(want.green||0))bad.push('perf: with the newest sweep failed the cells read '+JSON.stringify(tally(B))+', wanted every built cell blue');await c2.close();
// 2C GitHub unreachable
const c3=await ctxOf({gh:'abort'});const p3=await c3.newPage();await open(p3,'brnattend');await sleep(3000);const C=await readP(p3);
['quality','delivery'].forEach(k=>{if(lane(C,k).state!=='notrun')bad.push('perf: with GitHub unreachable '+k+' reads '+lane(C,k).state+', wanted Not run');});await c3.close();
// 3 speed: held back 4 s, and a browser with no vitals
const c4a=await ctxOf();const p4a=await c4a.newPage();await open(p4a,'brnattend');await sleep(3000);const N=await readP(p4a);R.lcp=N.vit.lcp;await c4a.close();
const c4=await ctxOf();await c4.route(/index\.html(\?.*)?$/,async r=>{await sleep(4000);r.continue();});const p4=await c4.newPage();await open(p4,'brnattend');await sleep(3000);const S=await readP(p4);R.slow=S.vit.lcp;
if(!(S.vit.lcp>=N.vit.lcp+3500)||lane(S,'speed').state!=='bad')bad.push('perf: held back 4 s, largest paint reads '+S.vit.lcp+' ms ('+lane(S,'speed').state+') against '+N.vit.lcp+' ms normal; wanted 3.5 s slower and off target');await c4.close();
const c5=await ctxOf({init:"try{Object.defineProperty(PerformanceObserver,'supportedEntryTypes',{get:()=>[]})}catch(e){}"});const p5=await c5.newPage();await open(p5,'brnattend');await sleep(3000);const Z=await readP(p5);
if(lane(Z,'speed').state!=='blind')bad.push('perf: a browser with no vitals reads '+lane(Z,'speed').state+', wanted Blind');await c5.close();
// 5 outcome through the restore control
const c6=await ctxOf();const p6=await c6.newPage();await open(p6,'enterprise');await sleep(4000);
const [d0]=await Promise.all([p6.waitForEvent('download',{timeout:20000}),p6.locator('main button',{hasText:/back ?up/i}).first().click()]);const f0=path.join(path.dirname(path.resolve(OUT)),'perf-base.json');await d0.saveAs(f0);
const B0=JSON.parse(fs.readFileSync(f0,'utf8'));const st=B0.state||B0;await open(p6,'brnattend');await sleep(3000);const O0=await readP(p6);const o0=lane(O0,'outcome').main;
const money=m=>{const x=(o0.match(m)||[])[1];return x?+x.replace(/,/g,''):0;};const inv0=money(/\$([\d,]+) invoiced/),got0=money(/\$([\d,]+) collected/);
const M=['January','February','March','April','May','June','July','August','September','October','November','December'];const t=new Date();const long=t.getDate()+' '+M[t.getMonth()]+' '+t.getFullYear();
const T=(st.invoices||[])[0]||{type:'Project',terms:'Net-10',due:'1 Jan',days:0};
const restore=async st2=>{const f1=path.join(path.dirname(path.resolve(OUT)),'perf-plant.json');fs.writeFileSync(f1,JSON.stringify({savedAt:new Date().toISOString(),state:st2}));await open(p6,'enterprise');await sleep(3000);await p6.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(f1);await sleep(3000);await open(p6,'brnattend');await sleep(3000);return readP(p6);};
const P1=await restore(Object.assign({},st,{invoices:(st.invoices||[]).concat([Object.assign({},T,{id:'PF1',customer:'PlantPerf',amount:1234,status:'Paid',issuedLong:long,paidLong:long,memo:'plant',ref:'',example:false})])}));const o1=lane(P1,'outcome').main;R.outcome=[o0,o1];
const m1=x=>+(((o1.match(x)||[])[1])||'0').replace(/,/g,'');if(m1(/\$([\d,]+) invoiced/)!==inv0+1234||m1(/\$([\d,]+) collected/)!==got0+1234)bad.push('perf: a planted Paid invoice of $1,234 moves Outcome from "'+o0+'" to "'+o1+'"');
const P2=await restore(Object.assign({},st,{invoices:[],connectors:Object.assign({},st.connectors,{payments:[]})}));if(lane(P2,'outcome').state!=='empty')bad.push('perf: a book with no invoices reads Outcome '+lane(P2,'outcome').state+' ("'+lane(P2,'outcome').main+'"), wanted Empty');await c6.close();
// 9 reduce motion, 10 phone width
const c7=await ctxOf({ctx:{reducedMotion:'reduce'}});const p7=await c7.newPage();for(const h of ['brnattend','dash']){await open(p7,h);await sleep(3500);const nn=await p7.evaluate(()=>document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.pf-svg')&&a.playState==='running').length);if(nn)bad.push('perf: with reduce motion '+nn+' animation(s) still run on '+h);}await c7.close();
const c8=await ctxOf({ctx:{viewport:{width:390,height:844}}});const p8=await c8.newPage();for(const h of ['brnattend','dash']){await open(p8,h);await sleep(3500);const sw=await p8.evaluate(()=>document.documentElement.scrollWidth);if(sw>390)bad.push('perf: sideways scroll at 390 px on '+h+' ('+sw+')');}await c8.close();
// 11 a fresh-bytes read is never answered from the service worker's cache
if(ROOT){const pf=path.join(ROOT,'perf-sw-probe.json');fs.writeFileSync(pf,'{"v":1}');try{const c9=await ctxOf({ctx:{serviceWorkers:'allow'}});const p9=await c9.newPage();await open(p9,'dash');await sleep(4000);await p9.reload({timeout:120000});await p9.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const ctl=await p9.evaluate(()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller));const v1=await p9.evaluate(()=>fetch('perf-sw-probe.json').then(r=>r.json()).then(j=>j.v).catch(()=>null));const kept=await p9.evaluate(async()=>{for(let i=0;i<60;i++){for(const n of await caches.keys()){if(await (await caches.open(n)).match('perf-sw-probe.json'))return true}await new Promise(r=>setTimeout(r,100))}return false});   /* Item 547 Pass 3: the worker stores the first read in the background; the second read waits until that copy is held, so a stale answer can no longer be missed by timing; a worker that bypasses its cache for the read stores nothing, and the wait then ends at 6 s */fs.writeFileSync(pf,'{"v":2}');
const v2=await p9.evaluate(()=>fetch('perf-sw-probe.json',{cache:'no-store'}).then(r=>r.json()).then(j=>j.v).catch(()=>null));R.sw={ctl,v1,v2,kept};if(!ctl)bad.push('perf: the service worker did not take control, so the fresh-read check could not run');else if(v2!==2)bad.push('perf: the service worker served a stale copy to a fresh read (got v'+v2+', wanted v2)');await c9.close();}finally{try{fs.unlinkSync(pf)}catch(e){}}}
}catch(e){bad.push('perf run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,180));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('perf: '+(bad.length?'faults '+bad.join('; '):(E.cells||140)+' cells at '+E.cov+'% coverage, as worked out outside the app; GitHub fixtures give 75%, 25%, 0.9 a week, 25 min, 48 h, then 60%, 40% and blue cells for a planted failed run, and Not run when unreachable; speed reads '+R.lcp+' ms, '+R.slow+' ms held back, Blind with no vitals; use counted and never sent; outcome Empty, then moved by a planted $1,234; the home card agrees and opens the board; Excel downloads; reduce-motion still; no sideways scroll at 390 px; a fresh read is never served from the service worker cache'));
process.exit(bad.length?1:0);})();
